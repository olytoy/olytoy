"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import BottomNav from "@/components/BottomNav";

export default function FeedPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/login");
        return;
      }
      setUser(data.user);
      loadVideos();
    });
  }, []);

  const loadVideos = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("videos")
      .select("*")
      .order("created_at", { ascending: false });
    setVideos(data || []);
    setLoading(false);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setUploadError("Choose a video file first.");
      return;
    }
    setUploading(true);
    setUploadError("");

    const fileName = `${user.id}-${Date.now()}-${file.name}`;
    const { error: uploadErr } = await supabase.storage
      .from("videos")
      .upload(fileName, file);

    if (uploadErr) {
      setUploadError(uploadErr.message);
      setUploading(false);
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from("videos")
      .getPublicUrl(fileName);

    const { error: insertErr } = await supabase.from("videos").insert({
      user_id: user.id,
      video_url: publicUrlData.publicUrl,
      caption,
    });

    if (insertErr) {
      setUploadError(insertErr.message);
      setUploading(false);
      return;
    }

    setCaption("");
    setFile(null);
    setShowUpload(false);
    setUploading(false);
    loadVideos();
  };

  if (!user) return null;

  return (
    <div className="pb-20">
      <div className="flex justify-between items-center px-4 py-4 sticky top-0 bg-black/90 backdrop-blur z-10 border-b border-neutral-900">
        <h1 className="font-black text-lg">Oltoy</h1>
        <button
          onClick={() => setShowUpload(true)}
          className="bg-purple-600 text-xs font-bold px-3 py-2 rounded-full"
        >
          + Upload
        </button>
      </div>

      {loading && <p className="text-center text-neutral-500 text-sm mt-10">Loading feed...</p>}

      {!loading && videos.length === 0 && (
        <p className="text-center text-neutral-500 text-sm mt-10 px-6">
          No videos yet — be the first to upload one.
        </p>
      )}

      <div className="flex flex-col gap-4 px-4 mt-4">
        {videos.map((v) => (
          <div key={v.id} className="bg-neutral-950 border border-neutral-900 rounded-2xl overflow-hidden">
            <video src={v.video_url} controls className="w-full aspect-[9/16] bg-black" />
            <p className="text-sm p-3">{v.caption}</p>
          </div>
        ))}
      </div>

      {showUpload && (
        <div className="fixed inset-0 bg-black/80 flex items-end z-50">
          <form
            onSubmit={handleUpload}
            className="w-full bg-neutral-950 rounded-t-3xl p-6 space-y-3 border-t border-neutral-800"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-sm">Upload a clip</h2>
              <button type="button" onClick={() => setShowUpload(false)} className="text-neutral-500 text-xs">
                Cancel
              </button>
            </div>
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full text-xs"
            />
            <textarea
              placeholder="Caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-sm h-20"
            />
            {uploadError && <p className="text-red-500 text-xs">{uploadError}</p>}
            <button
              type="submit"
              disabled={uploading}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 py-3 rounded-xl font-bold text-sm disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Publish"}
            </button>
          </form>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
