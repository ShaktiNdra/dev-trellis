import { signIn } from "@/auth";
import Link from "next/link";

import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { TbNetwork } from "react-icons/tb";

import {
    ArrowRight,
    ArrowUpRight,
    Users,
    GitBranch,
    Bell,
    ShieldCheck,
    Info
} from "lucide-react";

export default function SignupPage() {

    const features = [
        {
            icon: Users,
            title: "Find your developer community",
            description: "Connect with like-minded developers."
        },
        {
            icon: GitBranch,
            title: "Collaborate on real projects",
            description: "Turn ideas into meaningful software."
        },
        {
            icon: Bell,
            title: "Stay connected with GitHub",
            description: "Keep track of your project activity."
        }
    ];

    const buttonStyle = `
        group w-full flex items-center gap-4
        rounded-lg border border-border
        bg-surface px-5 py-4
        text-sm font-medium
        hover:bg-surface-hover
        hover:border-primary/40
        transition-all duration-200
        cursor-pointer
    `;

    return (
        <main className="min-h-screen bg-background grid lg:grid-cols-2">

            {/* Left Section */}

            <section className="hidden lg:flex relative flex-col
                                justify-between overflow-hidden
                                bg-surface border-r border-border
                                p-12 xl:p-16">

                {/* Grid Background */}

                <div className="absolute inset-0 pointer-events-none
                    opacity-[0.035]
                    bg-[linear-gradient(to_right,var(--color-foreground)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-foreground)_1px,transparent_1px)]
                    bg-size-[48px_48px]"
                />

                {/* Background Glow */}

                <div className="absolute w-112.5 h-112.5
                                rounded-full bg-primary/5 blur-[140px]
                                top-1/4 -left-40 pointer-events-none"
                />

                {/* Brand */}

                <Link
                    href="/"
                    className="relative flex items-center gap-3 w-fit"
                >

                    <div className="p-2.5 rounded-xl
                                    bg-primary-soft border border-primary/20">

                        <TbNetwork className="size-7 text-primary" />

                    </div>

                    <span className="text-2xl font-bold tracking-tight">
                        Dev<span className="text-primary">Trellis.</span>
                    </span>

                </Link>

                {/* Main Content */}

                <div className="relative max-w-lg py-12">

                    <div className="flex items-center gap-2 mb-6">

                        <span className="size-2 rounded-full bg-primary" />

                        <span className="text-xs text-primary
                                         uppercase tracking-[0.2em]
                                         font-medium">

                            Your next chapter starts here

                        </span>

                    </div>

                    <h1 className="text-5xl xl:text-6xl
                                   font-semibold tracking-tight
                                   leading-[1.15]">

                        Build something{" "}

                        <span className="text-primary">
                            extraordinary.
                        </span>

                    </h1>

                    <p className="text-muted leading-relaxed
                                  text-base mt-6 max-w-md">

                        Connect with developers, discover new
                        opportunities and turn ideas into real projects.

                    </p>

                    {/* Features */}

                    <div className="space-y-6 mt-12">

                        {features.map(({ icon: Icon, title, description }) => (

                            <div
                                key={title}
                                className="flex items-center gap-4"
                            >

                                <div className="shrink-0 size-11
                                                flex items-center justify-center
                                                rounded-lg bg-primary-soft
                                                border border-primary/10">

                                    <Icon className="size-5 text-primary" />

                                </div>

                                <div>

                                    <h3 className="text-sm font-medium
                                                   text-foreground">
                                        {title}
                                    </h3>

                                    <p className="text-xs text-muted mt-1">
                                        {description}
                                    </p>

                                </div>

                            </div>

                        ))}

                    </div>

                </div>

                {/* Left Footer */}

                <div className="relative flex items-center
                                justify-between text-xs text-muted">

                    <span>© Dev Trellis</span>

                    <Link
                        href="/"
                        className="flex items-center gap-1
                                   hover:text-primary transition-colors"
                    >

                        Explore platform

                        <ArrowUpRight size={14} />

                    </Link>

                </div>

            </section>

            {/* Right Section */}

            <section className="relative min-h-screen flex flex-col
                                items-center justify-center
                                px-6 py-24 sm:px-12">

                {/* Login Link */}

                <div className="absolute top-8 right-6 sm:right-10">

                    <p className="text-sm text-muted">

                        Already a member?{" "}

                        <Link
                            href="/login"
                            className="text-primary font-medium
                                       hover:text-primary-hover
                                       transition-colors"
                        >

                            Sign in

                        </Link>

                    </p>

                </div>

                <div className="w-full max-w-95">

                    {/* Mobile Brand */}

                    <Link
                        href="/"
                        className="flex lg:hidden items-center gap-3 mb-10"
                    >

                        <TbNetwork className="size-9 text-primary" />

                        <span className="text-2xl font-bold">
                            Dev<span className="text-primary">Trellis.</span>
                        </span>

                    </Link>

                    {/* Heading */}

                    <div className="mb-10">

                        <span className="text-xs font-medium text-primary
                                         uppercase tracking-[0.2em]">

                            Get started

                        </span>

                        <h2 className="text-3xl sm:text-4xl
                                       font-semibold tracking-tight mt-4">

                            Create your account.

                        </h2>

                        <p className="text-muted text-sm mt-4
                                      leading-relaxed">

                            Join a workspace built for developers
                            who believe in collaboration.

                        </p>

                    </div>

                    {/* OAuth Authentication */}

                    <div className="space-y-3">

                        {/* Google */}

                        <form action={async () => {
                            "use server";

                            await signIn("google", {
                                redirectTo: "/dashboard",
                            });
                        }}>

                            <button
                                type="submit"
                                className={buttonStyle}
                            >

                                <FcGoogle size={23} />

                                <span className="flex-1 text-left">
                                    Continue with Google
                                </span>

                                <ArrowRight
                                    className="size-4 text-muted
                                               group-hover:text-primary
                                               group-hover:translate-x-1
                                               transition-all"
                                />

                            </button>

                        </form>

                        {/* GitHub */}

                        <form action={async () => {
                            "use server";

                            await signIn("github", {
                                redirectTo: "/onboarding"
                            });
                        }}>

                            <button
                                type="submit"
                                className={buttonStyle}
                            >

                                <FaGithub size={23} />

                                <span className="flex-1 text-left">
                                    Continue with GitHub
                                </span>

                                <ArrowRight
                                    className="size-4 text-muted
                                               group-hover:text-primary
                                               group-hover:translate-x-1
                                               transition-all"
                                />

                            </button>

                        </form>

                    </div>

                    {/* Onboarding Information */}

                    <div className="flex items-start gap-3
                                    border-t border-border
                                    mt-8 pt-6">

                        <Info className="size-4 text-primary
                                         shrink-0 mt-0.5" />

                        <p className="text-xs text-muted leading-relaxed">

                            After signing up, you'll complete your
                            profile and set up your developer workspace.

                        </p>

                    </div>

                    {/* Security Footer */}

                    <div className="flex items-center justify-center
                                    gap-2 mt-10 text-xs text-muted">

                        <ShieldCheck size={15} />

                        Secure OAuth authentication

                    </div>

                </div>

            </section>

        </main>
    );
}