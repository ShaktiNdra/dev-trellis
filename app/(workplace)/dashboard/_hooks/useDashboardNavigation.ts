
"use client";

import { useState } from "react";

import type {
    Filter,
    Navigation,
    ProjectTab
} from "@/types";


// ================= HOOK =================

export function useDashboardNavigation(
    initialSelectedId = ""
) {


    // ================= NAVIGATION STATE =================

    const [filter, setFilter] =
        useState<Filter>("All");

    const [activeNav, setActiveNav] =
        useState<Navigation>("Messages");

    const [selectedId, setSelectedId] =
        useState(initialSelectedId);

    const [activeTab, setActiveTab] =
        useState<ProjectTab>("Chat");

    const [mobileChat, setMobileChat] =
        useState(false);


    // ================= HANDLE NAVIGATION =================

    function handleNavigation(name: Navigation) {

        setActiveNav(name);

        if (name === "Projects") {

            setFilter("Projects");

        } else if (name === "College") {

            setFilter("College");

        } else {

            setFilter("All");

        }

    }


    // ================= SELECT CONVERSATION =================

    function selectConversation(id: string) {

        setSelectedId(id);

        setActiveTab("Chat");

        setMobileChat(true);

    }


    // ================= RETURN =================

    return {

        filter,
        setFilter,

        activeNav,
        handleNavigation,

        selectedId,
        selectConversation,

        activeTab,
        setActiveTab,

        mobileChat,
        setMobileChat

    };

}
