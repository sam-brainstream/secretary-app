import logo from "public/logo.webp";
import {
  ListTodo,
  NotebookText,
  Pencil,
  PlusCircle,
  Settings,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../../ui/sidebar";
import UsageMeter from "./usage-meter";
import SettingsPopover from "./settings-popover";
// import { SignedIn, useAuth } from "@clerk/remix";
import { Link, redirect } from "react-router";
import type { Route } from ".react-router/types/app/+types/root";
import { getAuth } from "@clerk/react-router/ssr.server";
import { createClerkClient } from "@clerk/react-router/api.server";
import { useAuth } from "@clerk/react-router";

// Menu items.
const items = [
  {
    title: "New",
    url: "new",
    icon: PlusCircle,
  },
  {
    title: "Notes",
    url: "notes",
    icon: NotebookText,
  },
  {
    title: "Action Items",
    url: "actions",
    icon: ListTodo,
  },
  {
    title: "Prompts",
    url: "prompts",
    icon: Pencil,
  },
];

// TODO: remove the debug patch here that makes the sidebar hidden
// if the user id does not show up
export function AppSidebar() {
  // todo clerk
  const { isLoaded, isSignedIn, userId, sessionId, getToken } = useAuth();

  return (
    <Sidebar className="z-50">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            <img className="w-5 h-5 mr-2" src={logo} />
            Secretary
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link to={item.url} className="select-none">
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarGroupContent>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <a className="select-none cursor-pointer">
                  <Settings />
                  <span>Settings</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              {/* <SignedIn>
                <SettingsPopover>
                  <SidebarMenuButton asChild disabled>
                    <div className="select-none cursor-pointer">
                      <User />
                      <span>Profile</span>
                    </div>
                  </SidebarMenuButton>
                </SettingsPopover>
              </SignedIn> */}
            </SidebarMenuItem>
            <UsageMeter />
          </SidebarGroupContent>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
