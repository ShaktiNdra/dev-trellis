import { MessageSquare, FolderGit2, Users, LogOut, } from "lucide-react";
import { signOut } from "next-auth/react";
import { Navigation } from "@/types";
import Image from "next/image";
import AppVersion from "./AppVersion";
import { CurrentUser } from "@/types/user";
import DeveloperAvatar from "./DeveoperAvastar";


const navigation = [
    { name: "Messages", icon: MessageSquare },
    { name: "Projects", icon: FolderGit2 },
    { name: "College", icon: Users },
] as const;

interface Props {
    activeNav: Navigation;
    onNavigate: (name: Navigation) => void;
    user: CurrentUser;
}

export default function NavigationRail({
    activeNav,
    onNavigate,
    user
}: Props) {
    return (
        <aside className="hidden md:flex w-16 shrink-0 flex-col items-center border-r border-border bg-surface py-5">
            <div className="mb-8 flex size-12 items-center justify-center overflow-hidden rounded-xl bg-primary-soft">
                <Image
                    src="/logo.png"
                    alt="Dev Trellis Logo"
                    width={48}
                    height={48}
                    className="object-contain"
                    priority
                />
            </div>
            <div className="flex w-full flex-col items-center gap-3">

                {navigation.map(({ name, icon: Icon }) => (
                    <button
                        key={name}
                        title={name}
                        aria-label={name}
                        onClick={() => onNavigate(name)}
                        className={`flex size-11 items-center justify-center rounded-xl transition-colors
                            ${activeNav === name
                                ? "bg-primary-soft text-primary"
                                : "text-muted hover:bg-surface-hover hover:text-foreground"
                            }`}
                    >
                        <Icon size={21} />
                    </button>
                ))}

            </div>

            <div className="mt-auto flex flex-col items-center gap-5 mb-2">

                <button
                    title="Logout"
                    aria-label="Logout"
                    onClick={() => signOut({ redirectTo: "/login" })}
                    className="text-muted transition-colors hover:text-red-500"
                >
                    <LogOut size={22} />
                </button>

                {/* <button
                    aria-label="My profile"
                    className="flex size-10 items-center justify-center rounded-full border border-primary/20 bg-primary-soft text-sm font-semibold text-primary"
                >
                    ME
                    
                </button> */}

                <DeveloperAvatar
                    developerId={user.id}
                    name={user.name}
                    image={user.image}
                    size={40}
                />


            </div>

            <AppVersion />

        </aside>
    );
}