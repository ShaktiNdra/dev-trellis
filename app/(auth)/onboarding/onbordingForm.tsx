"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import type { College } from "@/types/college";
import { completeProfile } from "./action";
import Link from "next/link";
import { TbNetwork } from "react-icons/tb";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    GraduationCap,
    Globe,
    MapPin,
    ArrowRight,
    ArrowUpRight,
    Check,
    ShieldCheck,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

export default function OnboardingForm({
    email,
    colleges
}: {
    email: string;
    colleges: College[];
}) {

    const router = useRouter();

    const [password, setPassword] = useState("");
    const [country, setCountry] = useState("");
    const [state, setState] = useState("");
    const [collegeId, setCollegeId] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const countries = [
        ...new Set(colleges.map(college => college.country))
    ].sort();

    const states = [
        ...new Set(
            colleges
                .filter(college => college.country === country)
                .map(college => college.state)
        )
    ].sort();

    const filteredColleges = colleges.filter(
        college =>
            college.country === country &&
            college.state === state
    );

    const inputStyle = `
        w-full bg-background border border-border
        rounded-lg py-3 pl-11 pr-4 text-sm
        text-foreground placeholder:text-muted/60
        outline-none focus:border-primary
        focus:ring-2 focus:ring-primary/10
        transition-all duration-200
        disabled:opacity-40 disabled:cursor-not-allowed
    `;

    const iconStyle = `
        absolute left-4 top-1/2 -translate-y-1/2
        size-4 text-muted pointer-events-none
    `;

    const steps = [
        {
            title: "Create account",
            description: "Authentication completed"
        },
        {
            title: "Complete profile",
            description: "Personalize your workspace"
        },
        {
            title: "Start collaborating",
            description: "Enter your developer workspace"
        }
    ];

    async function handleSubmit(
        e: SubmitEvent<HTMLFormElement>
    ) {

        e.preventDefault();

        if (loading) return;

        setLoading(true);
        setError("");

        const formData = new FormData(e.currentTarget);

        try {

            const response = await completeProfile(formData);

            if (response.success) {
                router.replace("/dashboard");
            } else {
                setError(response.message);
            }

        } catch {

            setError("Something went wrong. Please try again.");

        } finally {

            setLoading(false);

        }
    }

    return (
        <main className="min-h-screen bg-background grid lg:grid-cols-2">

            {/* ================= LEFT SECTION ================= */}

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

                <div className="relative max-w-lg py-12">

                    <div className="flex items-center gap-2 mb-6">

                        <span className="size-2 rounded-full bg-primary" />

                        <span className="text-xs text-primary
                                         uppercase tracking-[0.2em]
                                         font-medium">

                            Make it yours

                        </span>

                    </div>

                    <h1 className="text-5xl xl:text-6xl
                                   font-semibold tracking-tight
                                   leading-[1.15]">

                        Your journey{" "}

                        <span className="text-primary">
                            starts here.
                        </span>

                    </h1>

                    <p className="text-muted leading-relaxed
                                  text-base mt-6 max-w-md">

                        Complete your profile and become part of
                        a connected developer community.

                    </p>

                    {/* Onboarding Progress */}

                    <div className="mt-12">

                        {steps.map((step, index) => (

                            <div key={step.title}>

                                <div className="flex items-center gap-4">

                                    <div className={`
                                        size-11 shrink-0 rounded-full
                                        flex items-center justify-center
                                        border text-sm font-semibold

                                        ${index === 0
                                            ? "bg-primary-soft border-primary/30 text-primary"
                                            : index === 1
                                                ? "bg-primary border-primary text-primary-foreground"
                                                : "bg-background border-border text-muted"
                                        }
                                    `}>

                                        {index === 0
                                            ? <Check size={20} />
                                            : index + 1
                                        }

                                    </div>

                                    <div>

                                        <h3 className={`
                                            text-sm font-medium
                                            ${index === 2
                                                ? "text-muted"
                                                : "text-foreground"
                                            }
                                        `}>
                                            {step.title}
                                        </h3>

                                        <p className="text-xs text-muted mt-1">
                                            {step.description}
                                        </p>

                                    </div>

                                </div>

                                {index !== steps.length - 1 && (

                                    <div className={`
                                        ml-5.25 w-px h-8 my-1
                                        ${index === 0
                                            ? "bg-primary/50"
                                            : "bg-border"
                                        }
                                    `} />

                                )}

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

            {/* ================= RIGHT SECTION ================= */}

            <section className="relative min-h-screen flex flex-col
                                items-center justify-center
                                px-6 py-24 sm:px-12">

                {/* Step Indicator */}

                <div className="absolute top-8 right-6 sm:right-10">

                    <p className="text-sm text-muted">

                        Step{" "}

                        <span className="text-primary font-medium">
                            02
                        </span>

                        {" "}/ 03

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

                    <div className="mb-8">

                        <span className="text-xs font-medium text-primary
                                         uppercase tracking-[0.2em]">

                            Profile setup

                        </span>

                        <h2 className="text-3xl sm:text-4xl
                                       font-semibold tracking-tight mt-4">

                            Complete your profile.

                        </h2>

                        <p className="text-muted text-sm mt-3">

                            One last step before you start building.

                        </p>

                    </div>

                    {/* ================= FORM ================= */}

                    <form
                        className="space-y-5"
                        onSubmit={handleSubmit}
                        method="post"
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

                                <Mail className={iconStyle} />

                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    readOnly
                                    className={`${inputStyle}
                                        pr-11 text-muted cursor-not-allowed`}
                                />

                                <LockKeyhole
                                    className="absolute right-4 top-1/2
                                               -translate-y-1/2 size-4
                                               text-muted"
                                />

                            </div>

                        </div>

                        {/* Password */}

                        <div className="space-y-2">

                            <label
                                htmlFor="password"
                                className="text-sm font-medium"
                            >
                                Create password
                            </label>

                            <div className="relative">

                                <LockKeyhole className={iconStyle} />

                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                    className={`${inputStyle} pr-12`}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="absolute right-4 top-1/2
                                               -translate-y-1/2
                                               text-muted hover:text-primary
                                               transition-colors cursor-pointer"
                                >

                                    {showPassword
                                        ? <EyeOff size={17} />
                                        : <Eye size={17} />
                                    }

                                </button>

                            </div>

                            <p className="text-xs text-muted">
                                Use at least 8 characters.
                            </p>

                        </div>

                        {/* Education Section */}

                        <div className="border-t border-border pt-5">

                            <div className="flex items-center gap-2 mb-5">

                                <GraduationCap
                                    className="size-5 text-primary"
                                />

                                <h3 className="text-sm font-semibold">
                                    Education details
                                </h3>

                            </div>

                            {/* Country and State */}

                            <div className="grid grid-cols-1
                                            sm:grid-cols-2 gap-3">

                                {/* Country */}

                                <div className="space-y-2">

                                    <label
                                        htmlFor="country"
                                        className="text-sm font-medium"
                                    >
                                        Country
                                    </label>

                                    <div className="relative">

                                        <Globe className={iconStyle} />

                                        <select
                                            id="country"
                                            value={country}
                                            onChange={e => {
                                                setCountry(e.target.value);
                                                setState("");
                                                setCollegeId("");
                                            }}
                                            required
                                            className={inputStyle}
                                        >

                                            <option value="">
                                                Select country
                                            </option>

                                            {countries.map(country => (

                                                <option
                                                    key={country}
                                                    value={country}
                                                >
                                                    {country}
                                                </option>

                                            ))}

                                        </select>

                                    </div>

                                </div>

                                {/* State */}

                                <div className="space-y-2">

                                    <label
                                        htmlFor="state"
                                        className="text-sm font-medium"
                                    >
                                        State
                                    </label>

                                    <div className="relative">

                                        <MapPin className={iconStyle} />

                                        <select
                                            id="state"
                                            value={state}
                                            onChange={e => {
                                                setState(e.target.value);
                                                setCollegeId("");
                                            }}
                                            disabled={!country}
                                            required
                                            className={inputStyle}
                                        >

                                            <option value="">
                                                Select state
                                            </option>

                                            {states.map(state => (

                                                <option
                                                    key={state}
                                                    value={state}
                                                >
                                                    {state}
                                                </option>

                                            ))}

                                        </select>

                                    </div>

                                </div>

                            </div>

                            {/* College */}

                            <div className="space-y-2 mt-5">

                                <label
                                    htmlFor="college"
                                    className="text-sm font-medium"
                                >
                                    College / University
                                </label>

                                <div className="relative">

                                    <GraduationCap className={iconStyle} />

                                    <select
                                        id="college"
                                        name="collegeId"
                                        value={collegeId}
                                        onChange={e => setCollegeId(e.target.value)}
                                        disabled={!state}
                                        required
                                        className={inputStyle}
                                    >

                                        <option value="">
                                            Select your college
                                        </option>

                                        {filteredColleges.map(college => (

                                            <option
                                                key={college.id}
                                                value={college.id}
                                            >
                                                {college.name}
                                            </option>

                                        ))}

                                    </select>

                                </div>

                            </div>

                        </div>

                        {/* Error Message */}

                        {error && (

                            <div
                                role="alert"
                                className="flex items-start gap-3
                                           rounded-lg border border-danger/30
                                           bg-danger/10 px-4 py-3
                                           text-sm text-danger"
                            >

                                <AlertCircle className="size-4 shrink-0 mt-0.5" />

                                <span>{error}</span>

                            </div>

                        )}

                        {/* Submit Button */}

                        <button
                            type="submit"
                            disabled={loading || !collegeId}
                            className="group w-full flex items-center
                                       justify-center gap-2 rounded-lg
                                       bg-primary text-primary-foreground
                                       font-semibold text-sm py-3.5
                                       hover:bg-primary-hover
                                       transition-all cursor-pointer
                                       disabled:opacity-50
                                       disabled:cursor-not-allowed"
                        >

                            {loading ? (

                                <>
                                    <LoaderCircle
                                        className="size-4 animate-spin"
                                    />

                                    Completing profile...
                                </>

                            ) : (

                                <>
                                    Complete profile

                                    <ArrowRight
                                        className="size-4
                                                   group-hover:translate-x-1
                                                   transition-transform"
                                    />
                                </>

                            )}

                        </button>

                    </form>

                    {/* Security Footer */}

                    <div className="flex items-center justify-center
                                    gap-2 mt-8 text-xs text-muted">

                        <ShieldCheck size={15} />

                        Secure profile setup

                    </div>

                </div>

            </section>

        </main>
    );
}