import type { SettingsType } from "./types/type";
import { ChartColumn, UserIcon } from "lucide-react";
import Account from "./components/user/settings/account/Account";
import { Usage } from "./components/user/settings/Usage";

export const settingsList: SettingsType[] = [
  {
    id: "account",
    name: "Account",
    Icon: UserIcon,
    Component: Account,
  },
  {
    id: "usage",
    name: "Usage",
    Icon: ChartColumn,
    Component: Usage,
  },
];
