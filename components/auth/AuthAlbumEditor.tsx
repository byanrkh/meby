"use client";

import type { ComponentProps } from "react";
import AlbumEditor from "@/components/archive/AlbumEditor";
import { useLoggedIn } from "@/components/auth/useLoggedIn";

type Props = Omit<ComponentProps<typeof AlbumEditor>, "canManage">;

export default function AuthAlbumEditor(props: Props) {
  return <AlbumEditor {...props} canManage={useLoggedIn()} />;
}
