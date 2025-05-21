import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";

interface Props {
  content: string;
}

export default function StreamingMarkdown({ content }: Props) {
  useEffect(() => {
    console.log("Change detected");
  }, [content]);

  return (
    <div>
      {/* Already-rendered content */}
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
