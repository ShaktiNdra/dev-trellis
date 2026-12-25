
import Link from "next/link";
import { ArrowRight, Users, GitPullRequest, MessageSquare, Sparkles, } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { FaGithub } from "react-icons/fa";
import { Suspense } from "react";


export default function Home() {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <HomeContent />
        </Suspense>
    );
}

async function HomeContent() {

   const session = await auth();

    if (session?.user?.id) {
        redirect("/dashboard");
    }


  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">

      {/* Navbar */}
      <nav className="w-full border-b border-border bg-background">

        <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between">

          {/* Logo */}
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight"
          >
            Dev<span className="text-primary">Trellis.</span>
          </Link>

          {/* Navigation Links */}
          <ul className="hidden md:flex items-center gap-10 text-sm font-medium text-muted">

            <li>
              <Link
                href="/about"
                className="hover:text-primary transition-colors"
              >
                About
              </Link>
            </li>

            <li>
              <Link
                href="/features"
                className="hover:text-primary transition-colors"
              >
                Features
              </Link>
            </li>

          </ul>

          {/* Authentication */}
          <div className="flex items-center gap-4">

            <Link
              href="/login"
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Sign in
            </Link>

            <Link
              href="/signup"
              className="bg-primary hover:bg-primary-hover text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
            >
              Sign up
            </Link>

          </div>

        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative flex-1 flex items-center justify-center overflow-hidden">

        {/* Grid Background */}
        <div
         
        />

        {/* Amber Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-87.5 bg-primary/8 blur-[140px] rounded-full pointer-events-none" />

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-28 text-center">

          {/* Introduction */}
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full border border-primary/20 bg-primary/5">
            <Sparkles size={14} className="text-primary" />
            <span className="text-xs font-medium text-primary">
              Built for developers, by developers
            </span>
          </div>
          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.15]">
            Great ideas deserve
            <span className="block text-primary">
              great collaboration.
            </span>
          </h1>

          {/* Description */}
          <p className="max-w-2xl mx-auto mt-7 text-base md:text-lg text-muted leading-relaxed">

            Connect with developers, build communities,
            collaborate on projects and stay connected with
            GitHub — all in one workspace.

          </p>

          {/* Get Started */}
          <div className="mt-10 flex justify-center">

            <Link
              href="/signup"
              className="group inline-flex items-center gap-3
              bg-primary hover:bg-primary-hover
              text-primary-foreground font-semibold
              px-7 py-3.5 rounded-lg
              transition-colors duration-200"
            >
              Get started

              <ArrowRight
                size={19}
                className="group-hover:translate-x-1 transition-transform"
              />

            </Link>

          </div>

          {/* Feature Icons */}
          <div className="mt-14 flex flex-wrap items-center justify-center gap-8 md:gap-12 text-muted">

            <FaGithub
              size={25}
              className="hover:text-primary transition-colors"
            />

            <Users
              size={25}
              className="hover:text-primary transition-colors"
            />

            <GitPullRequest
              size={25}
              className="hover:text-primary transition-colors"
            />

            <MessageSquare
              size={25}
              className="hover:text-primary transition-colors"
            />

          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-background">

        <div className="max-w-7xl mx-auto px-6 md:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">

          <p>© 2026 Dev Trellis. All rights reserved.</p>

          <p>Connect. Collaborate. Create.</p>

        </div>

      </footer>

    </div>
  );
}
