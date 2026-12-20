import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

const BUCKET = "Project Files";

const ALLOWED_EXTENSIONS: Record<string, string[]> = {
  plans: ["pdf", "dwg", "dxf"],
  images: ["jpg", "jpeg", "png", "webp"],
};

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("Authorization");

    if (!authorization || !/^Bearer\s+\S+$/i.test(authorization)) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const token = authorization.replace(/^Bearer\s+/i, "").trim();

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: "Your session is invalid or expired." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const category = body.category;
    const fileName = body.fileName;

    if (
      category !== "plans" &&
      category !== "images"
    ) {
      return NextResponse.json(
        { error: "Invalid file category." },
        { status: 400 }
      );
    }

    if (
      typeof fileName !== "string" ||
      !fileName.trim() ||
      fileName.length > 255
    ) {
      return NextResponse.json(
        { error: "Invalid file name." },
        { status: 400 }
      );
    }

    const extension = fileName.split(".").pop()?.toLowerCase() || "";

    if (!ALLOWED_EXTENSIONS[category].includes(extension)) {
      return NextResponse.json(
        { error: "File type not allowed." },
        { status: 400 }
      );
    }

    const safeName =
      fileName
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .slice(-150) || `upload.${extension}`;

    const path = `${authData.user.id}/${crypto.randomUUID()}/${category}/${safeName}`;

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUploadUrl(path, {
        upsert: false,
      });

    if (error || !data) {
      console.error("SIGNED UPLOAD ERROR:", error);

      return NextResponse.json(
        { error: "Could not prepare file upload." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      path: data.path,
      token: data.token,
    });
  } catch (error) {
    console.error("UPLOAD PREPARATION ERROR:", error);

    return NextResponse.json(
      { error: "Could not prepare file upload." },
      { status: 500 }
    );
  }
}