import React from "react";
import { SidebarProvider } from "../ui/sidebar";
import { ClerkProvider } from "@clerk/react-router";

interface ProvidersProps {
  children: React.ReactNode;
}

const Providers: React.FC<ProvidersProps> = ({ children }) => {
  return <SidebarProvider>{children}</SidebarProvider>;
};

export default Providers;
