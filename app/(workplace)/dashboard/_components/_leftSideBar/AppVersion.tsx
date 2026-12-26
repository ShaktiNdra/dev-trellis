import packageJson from "@/package.json";

export default function AppVersion() {
    return (
        <span className="text-xs text-muted">
            v {packageJson.version}
        </span>
    );
}