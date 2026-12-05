import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { Readable } from "node:stream";
import { db } from "@/db";
import { assignments, classes, submissions } from "@/db/schema";
import { getSessionUser } from "@/lib/session";

const uploadDir = process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads");

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak berhak" }, { status: 401 });
  }

  const { id } = await context.params;
  const submissionId = Number(id);

  const row = (
    await db
      .select({
        studentId: submissions.studentId,
        fileName: submissions.fileName,
        filePath: submissions.filePath,
        teacherId: classes.teacherId,
      })
      .from(submissions)
      .innerJoin(assignments, eq(submissions.assignmentId, assignments.id))
      .innerJoin(classes, eq(assignments.classId, classes.id))
      .where(eq(submissions.id, submissionId))
      .limit(1)
  )[0];

  const allowed =
    row &&
    (row.studentId === user.id || row.teacherId === user.id || user.role === "admin");

  if (!row || !allowed || !row.filePath || !row.fileName) {
    return NextResponse.json({ error: "Berkas tidak ditemukan" }, { status: 404 });
  }

  const safePath = path.join(
    /*turbopackIgnore: true*/ uploadDir,
    path.basename(row.filePath),
  );
  try {
    const info = await stat(safePath);
    if (!info.isFile()) throw new Error("not a file");
  } catch {
    return NextResponse.json({ error: "Berkas tidak tersedia" }, { status: 404 });
  }

  const stream = Readable.toWeb(createReadStream(safePath)) as ReadableStream;
  return new NextResponse(stream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String((await stat(safePath)).size),
      "Content-Disposition": `attachment; filename="${encodeURIComponent(row.fileName)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
