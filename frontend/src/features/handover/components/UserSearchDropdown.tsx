import { useState, useRef, useEffect } from "react";
import type { IUser } from "@/api";

interface UserSearchDropdownProps {
    users: IUser[];
    selectedUserId: number | string | null;
    onSelect: (user: IUser) => void;
    placeholder?: string;
    label?: string;
}

const UserSearchDropdown = ({
    users,
    selectedUserId,
    onSelect,
    placeholder = "Search user…",
    label,
}: UserSearchDropdownProps) => {
    const [search, setSearch] = useState<string>("");
    const [showList, setShowList] = useState<boolean>(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (selectedUserId) {
            const found = users.find((u) => u.id === selectedUserId);
            if (found) setSearch(found.name);
        } else {
            setSearch("");
        }
    }, [selectedUserId, users]);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setShowList(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const filtered = users.filter((u) =>
        u.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="relative w-full" ref={wrapperRef}>
            {label && (
                <label className="mb-1.5 block text-sm font-medium text-ink-200">
                    {label}
                </label>
            )}
            <input
                type="text"
                placeholder={placeholder}
                value={search}
                onFocus={() => setShowList(true)}
                onChange={(e) => {
                    setSearch(e.target.value);
                    setShowList(true);
                }}
                className="block h-11 w-full rounded-xl border border-white/[0.08] bg-ink-850 px-3.5 text-sm text-ink-100 placeholder:text-ink-500 transition-all hover:border-white/[0.12] focus:border-bloom-500/60 focus:outline-none focus:ring-4 focus:ring-bloom-500/15"
            />
            {showList && (
                <ul className="absolute z-30 mt-1 max-h-48 w-full overflow-x-hidden overflow-y-auto rounded-xl border border-white/[0.08] bg-ink-850 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)] backdrop-blur">
                    {filtered.length > 0 ? (
                        filtered.map((user) => (
                            <li
                                key={user.id}
                                onClick={() => {
                                    onSelect(user);
                                    setSearch(user.name);
                                    setShowList(false);
                                }}
                                className="cursor-pointer border-b border-white/[0.04] px-3.5 py-2.5 text-sm text-ink-200 last:border-b-0 hover:bg-white/[0.06] hover:text-ink-100"
                            >
                                <span className="font-medium">{user.name}</span>
                            </li>
                        ))
                    ) : (
                        <li className="px-3.5 py-2.5 text-sm text-ink-500">
                            No users found
                        </li>
                    )}
                </ul>
            )}
        </div>
    );
};

export default UserSearchDropdown;