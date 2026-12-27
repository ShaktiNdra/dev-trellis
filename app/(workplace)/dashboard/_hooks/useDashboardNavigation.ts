"use client";

import { useState } from "react";
import type { Filter, Navigation, ProjectTab } from "@/types";

export function useDashboardNavigation(initialSelectedId = "") {
    const [filter, setFilter] = useState<Filter>("All");
    const [activeNav, setActiveNav] = useState<Navigation>("Messages");
    const [selectedId, setSelectedId] = useState(initialSelectedId);
    const [activeTab, setActiveTab] = useState<ProjectTab>("Chat");
    const [mobileChat, setMobileChat] = useState(false);

    function handleNavigation(name: Navigation) {
        setActiveNav(name);
        if (name === "Projects") setFilter("Projects");
        else if (name === "College") setFilter("College");
        else setFilter("All");
    }

    function selectConversation(id: string) {
        setSelectedId(id);
        setActiveTab("Chat");
        setMobileChat(true);
    }

    return {
        filter, setFilter,
        activeNav, handleNavigation,
        selectedId, selectConversation,
        activeTab, setActiveTab,
        mobileChat, setMobileChat
    };
}
