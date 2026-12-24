import { signIn } from "@/auth";
import Link from "next/link";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { TbNetwork } from "react-icons/tb";

import {
    ArrowRight,
    ArrowUpRight,
    Mail,
    LockKeyhole,
    ShieldCheck,
    GitBranch,
    Users,
    Code2
} from "lucide-react";


export default function Login() {

    const inputStyle = `
        w-full bg-background border border-border
        rounded-lg py-3 pl-11 pr-4 text-sm
        text-foreground placeholder:text-muted/60
        outline-none focus:border-primary
        focus:ring-2 focus:ring-primary/10
        transition-all duration-200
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
                                top-1/4 -left-40 pointer-events-none" />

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

                <div className="relative max-w-lg">

                    <div className="flex items-center gap-2 mb-6">

                        <span className="size-2 rounded-full bg-primary" />

                        <span className="text-xs text-primary
                                         uppercase tracking-[0.2em]
                                         font-medium">
                            Built for developers
                        </span>

                    </div>

                    <h1 className="text-5xl xl:text-6xl
                                   font-semibold tracking-tight
                                   leading-[1.15]">

                        Great software is built{" "}

                        <span className="text-primary">
                            together.
                        </span>

                    </h1>

                    <p className="text-muted leading-relaxed
                                  text-base mt-6 max-w-md">

                        Your projects, teams and developer communities.
                        One connected workspace to collaborate,
                        create and build better software.

                    </p>

                    {/* Feature Cards */}

                    <div className="grid grid-cols-3 gap-3 mt-12">

                        {[
                            {
                                icon: Users,
                                title: "Connect"
                            },
                            {
                                icon: GitBranch,
                                title: "Collaborate"
                            },
                            {
                                icon: Code2,
                                title: "Build"
                            }
                        ].map(({ icon: Icon, title }) => (

                            <div
                                key={title}
                                className="rounded-xl border border-border
                                           bg-background/50 p-4"
                            >

                                <Icon className="size-5 text-primary mb-3" />

                                <p className="text-sm text-foreground
                                              font-medium">
                                    {title}
                                </p>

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
                                px-6 py-20 sm:px-12">

                {/* Top Navigation */}

                <div className="absolute top-8 right-6 sm:right-10">

                    <p className="text-sm text-muted">

                        New to Dev Trellis?{" "}

                        <Link
                            href="/signup"
                            className="text-primary font-medium
                                       hover:text-primary-hover
                                       transition-colors"
                        >
                            Sign up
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

                    <div className="mb-9">

                        <h2 className="text-3xl sm:text-4xl
                                       font-semibold tracking-tight">

                            Welcome back.

                        </h2>

                        <p className="text-muted text-sm mt-3">

                            Sign in to your developer workspace.

                        </p>

                    </div>

                    {/* Credentials Login */}

                    <form
                        className="space-y-5"
                        action={async (formData) => {
                            "use server";

                            await signIn("credentials", {
                                email: formData.get("email"),
                                password: formData.get("password"),
                                redirectTo: "/dashboard"
                            });
                        }}
                    >

                        {/* Email */}

                        <div className="space-y-2">

                            <label
                                htmlFor="email"
                                className="text-sm font-medium"
                            >
                                Email address
                            </label>

                            <div className="relative">

                                <Mail className="absolute left-4 top-1/2
                                                 -translate-y-1/2
                                                 size-4 text-muted" />

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    required
                                    className={inputStyle}
                                />

                            </div>

                        </div>

                        {/* Password */}

                        <div className="space-y-2">

                            <label
                                htmlFor="password"
                                className="text-sm font-medium"
                            >
                                Password
                            </label>

                            <div className="relative">

                                <LockKeyhole
                                    className="absolute left-4 top-1/2
                                               -translate-y-1/2
                                               size-4 text-muted"
                                />

                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className={inputStyle}
                                />

                            </div>

                        </div>

                        {/* Submit */}

                        <button
                            type="submit"
                            className="group w-full flex items-center
                                       justify-center gap-2 rounded-lg
                                       bg-primary text-primary-foreground
                                       font-semibold text-sm py-3.5
                                       hover:bg-primary-hover
                                       transition-all cursor-pointer mt-2"
                        >

                            Sign in

                            <ArrowRight
                                className="size-4 group-hover:translate-x-1
                                           transition-transform"
                            />

                        </button>

                    </form>

                    {/* Divider */}

                    <div className="flex items-center gap-4 my-7">

                        <div className="h-px flex-1 bg-border" />

                        <span className="text-xs text-muted">
                            or continue with
                        </span>

                        <div className="h-px flex-1 bg-border" />

                    </div>

                    {/* OAuth Buttons */}

                    <div className="grid grid-cols-2 gap-3">

                        {/* Google */}

                        <form action={async () => {
                            "use server";

                            await signIn("google", {
                                redirectTo: "/onboarding"
                            });
                        }}>

                            <button
                                type="submit"
                                className="w-full flex items-center
                                           justify-center gap-3 py-3
                                           rounded-lg border border-border
                                           bg-surface hover:bg-surface-hover
                                           hover:border-primary/40
                                           transition-all text-sm
                                           font-medium cursor-pointer"
                            >

                                <FcGoogle size={20} />

                                Google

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
                                className="w-full flex items-center
                                           justify-center gap-3 py-3
                                           rounded-lg border border-border
                                           bg-surface hover:bg-surface-hover
                                           hover:border-primary/40
                                           transition-all text-sm
                                           font-medium cursor-pointer"
                            >

                                <FaGithub size={20} />

                                GitHub

                            </button>

                        </form>

                    </div>

                    {/* Security Footer */}

                    <div className="flex items-center justify-center
                                    gap-2 mt-10 text-xs text-muted">

                        <ShieldCheck size={15} />

                        Secure authentication

                    </div>

                </div>

            </section>

        </main>
    );
}