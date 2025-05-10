import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ActionResultContentProps {
  content?: string; // The markdown content to be rendered.
}

/**
 * ActionContent component renders markdown content with custom styles.
 * It uses ReactMarkdown to parse and display markdown content, and applies
 * additional styles for tables using a style tag.
 *
 * @param {ActionContentProps} props - The props for the component.
 * @returns {JSX.Element} The rendered component.
 */
export default function ActionResultContent({
  content,
}: ActionResultContentProps) {
  // Define custom styles for table elements in markdown content.
  const styles = `
    <style>
    table {
      border-collapse: collapse;
      width: 100%;
    }

    th, td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: left;
    }

    th {
      background-color: #f2f2f2;
    }
    </style>
  `;

  return (
    <div className="ml-5 max-h-96 overflow-y-scroll">
      {/* Inject custom styles into the component */}
      <div
        dangerouslySetInnerHTML={{ __html: styles }}
        className="ml-6 mr-10 text-left"
      />
      {/* Render markdown content with ReactMarkdown and apply remarkGfm plugin */}
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
