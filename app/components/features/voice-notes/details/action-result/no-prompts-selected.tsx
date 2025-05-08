import React from "react";
import { Link } from "react-router";

const NoPromptsSelected = () => {
  return (
    <div className="text-sm mt-2">
      🌱 No prompts selected.{" "}
      <Link className="text-blue-500 hover:underline" to={"/prompts"}>
        Click here to add them.
      </Link>
    </div>
  );
};

export default NoPromptsSelected;
