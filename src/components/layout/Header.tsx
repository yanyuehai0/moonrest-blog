"use client";

import { SearchDialog } from "@/components/ui/SearchDialog";
import { ShortcutsDialog } from "@/components/ui/ShortcutsDialog";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import Link from "next/link";
import { useEffect, useState } from "react";

export function Header() {
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useKeyboardShortcuts([
    { key: "/", action: () => setShowSearch(true), description: "搜索" },
  ]);

  useEffect(() => {
    const handleToggleShortcuts = () => setShowShortcuts((prev) => !prev);
    window.addEventListener("toggle-shortcuts-dialog", handleToggleShortcuts);
    return () =>
      window.removeEventListener(
        "toggle-shortcuts-dialog",
        handleToggleShortcuts,
      );
  }, []);

  useEffect(() => {
    let lastScrollY = 0;
    let lastScrollTime = Date.now();

    const handleWindowScroll = () => {
      const currentScrollY = window.scrollY;
      const now = Date.now();
      const timeDelta = now - lastScrollTime;
      const scrollDelta = currentScrollY - lastScrollY;
      const velocity = timeDelta > 0 ? Math.abs(scrollDelta) / timeDelta : 0;

      if (currentScrollY < 80) {
        setVisible(true);
        setScrolled(false);
      } else if (scrollDelta > 5 && velocity > 0.5) {
        setVisible(false);
        setScrolled(true);
      } else if (scrollDelta < -5) {
        setVisible(true);
        setScrolled(true);
      }

      lastScrollY = currentScrollY;
      lastScrollTime = now;
    };

    const handleContainerScroll = () => {
      const container = document.querySelector("main > div");
      if (!container) return;

      const currentScrollY = container.scrollTop;
      const now = Date.now();
      const timeDelta = now - lastScrollTime;
      const scrollDelta = currentScrollY - lastScrollY;
      const velocity = timeDelta > 0 ? Math.abs(scrollDelta) / timeDelta : 0;

      if (currentScrollY < 80) {
        setVisible(true);
        setScrolled(false);
      } else if (scrollDelta > 5 && velocity > 0.3) {
        setVisible(false);
        setScrolled(true);
      } else if (scrollDelta < -5) {
        setVisible(true);
        setScrolled(true);
      }

      lastScrollY = currentScrollY;
      lastScrollTime = now;
    };

    window.addEventListener("scroll", handleWindowScroll, { passive: true });

    const container = document.querySelector("main > div");
    if (container) {
      container.addEventListener("scroll", handleContainerScroll, {
        passive: true,
      });
    }

    return () => {
      window.removeEventListener("scroll", handleWindowScroll);
      if (container) {
        container.removeEventListener("scroll", handleContainerScroll);
      }
    };
  }, []);

  return (
    <>
      <header
        className={`fixed top-3 left-3 right-3 z-50 transition-all duration-300 ${
          visible
            ? "translate-y-0 opacity-100"
            : "-translate-y-[120%] opacity-0 pointer-events-none"
        }`}
      >
        {/* Cyber container with tech frame */}
        <div
          className="relative rounded-lg overflow-hidden"
          style={{
            background: scrolled
              ? "linear-gradient(135deg, rgba(0, 10, 20, 0.95) 0%, rgba(10, 5, 20, 0.9) 100%)"
              : "linear-gradient(135deg, rgba(0, 10, 20, 0.75) 0%, rgba(10, 5, 20, 0.7) 100%)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(0, 255, 255, 0.15)",
            boxShadow: scrolled
              ? "0 0 40px rgba(0, 255, 255, 0.2), 0 0 80px rgba(255, 0, 255, 0.1), inset 0 0 60px rgba(0, 255, 255, 0.03)"
              : "0 0 20px rgba(0, 255, 255, 0.1), inset 0 0 30px rgba(0, 255, 255, 0.02)",
          }}
        >
          {/* Top accent line */}
          <div
            className="absolute top-0 left-0 right-0 h-[1px]"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.6), rgba(255, 0, 255, 0.6), transparent)",
              boxShadow: "0 0 10px rgba(0, 255, 255, 0.5)",
            }}
          />

          {/* Bottom accent line */}
          <div
            className="absolute bottom-0 left-0 right-0 h-[1px]"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(255, 0, 255, 0.4), rgba(0, 255, 255, 0.4), transparent)",
            }}
          />

          {/* Corner accents */}
          <div
            className="absolute top-0 left-0 w-8 h-8 border-l-2 border-t-2 rounded-tl-lg"
            style={{ borderColor: "rgba(0, 255, 255, 0.4)" }}
          />
          <div
            className="absolute top-0 right-0 w-8 h-8 border-r-2 border-t-2 rounded-tr-lg"
            style={{ borderColor: "rgba(255, 0, 255, 0.4)" }}
          />
          <div
            className="absolute bottom-0 left-0 w-8 h-8 border-l-2 border-b-2 rounded-bl-lg"
            style={{ borderColor: "rgba(255, 0, 255, 0.4)" }}
          />
          <div
            className="absolute bottom-0 right-0 w-8 h-8 border-r-2 border-b-2 rounded-br-lg"
            style={{ borderColor: "rgba(0, 255, 255, 0.4)" }}
          />

          <div className="relative z-10 flex h-12 items-center justify-between px-5">
            {/* Logo */}
            <Link
              href="/"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="group flex items-center gap-2 cursor-pointer"
            >
              {/* Tech icon */}
              <div
                className="w-8 h-8 relative"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(0, 255, 255, 0.2), rgba(255, 0, 255, 0.2))",
                  border: "1px solid rgba(0, 255, 255, 0.3)",
                  borderRadius: "4px",
                }}
              >
                <div
                  className="absolute inset-0 flex items-center justify-center text-xs font-bold"
                  style={{
                    background: "linear-gradient(135deg, #0ff, #f0f)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  M
                </div>
              </div>

              <span
                className="text-lg font-bold tracking-widest"
                style={{
                  background:
                    "linear-gradient(135deg, #0ff 0%, #fff 50%, #f0f 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  filter: "drop-shadow(0 0 8px rgba(0, 255, 255, 0.5))",
                }}
              >
                Moonrest
              </span>
            </Link>

            <div className="flex items-center gap-3">
              {/* Nav links */}
              <nav className="hidden md:flex items-center gap-5">
                {[
                  { href: "/", label: "首页", color: "#0ff" },
                  { href: "/posts", label: "文章", color: "#f0f" },
                  { href: "/portfolio", label: "作品集", color: "#0ff" },
                  { href: "/about", label: "关于", color: "#f0f" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="relative group cursor-pointer py-1"
                  >
                    <span
                      className="text-sm font-medium transition-all duration-200"
                      style={{ color: `${item.color}` }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.color = item.color)
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.color = `${item.color}99`)
                      }
                    >
                      {item.label}
                    </span>
                    {/* Active indicator */}
                    <span
                      className="absolute -bottom-0.5 left-0 w-full h-[1px] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                      style={{
                        background: `linear-gradient(90deg, ${item.color}, ${item.color === "#0ff" ? "#f0f" : "#0ff"})`,
                        boxShadow: `0 0 8px ${item.color}`,
                      }}
                    />
                  </Link>
                ))}
              </nav>

              {/* Action buttons */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowSearch(true)}
                  aria-label="搜索"
                  className="w-8 h-8 flex items-center justify-center rounded transition-all duration-200 cursor-pointer"
                  style={{
                    color: "rgba(0, 255, 255, 0.5)",
                    background: "transparent",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = "#0ff";
                    e.currentTarget.style.background = "rgba(0, 255, 255, 0.1)";
                    e.currentTarget.style.boxShadow =
                      "0 0 15px rgba(0, 255, 255, 0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = "rgba(0, 255, 255, 0.5)";
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </button>

                <button
                  onClick={() => setShowShortcuts(true)}
                  aria-label="快捷键说明"
                  className="w-8 h-8 flex items-center justify-center rounded transition-all duration-200 cursor-pointer"
                  style={{
                    color: "rgba(0, 255, 255, 0.5)",
                    background: "transparent",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = "#0ff";
                    e.currentTarget.style.background = "rgba(0, 255, 255, 0.1)";
                    e.currentTarget.style.boxShadow =
                      "0 0 15px rgba(0, 255, 255, 0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = "rgba(0, 255, 255, 0.5)";
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </button>

                <Link href="/admin/dashboard" className="hidden md:block ml-1">
                  <button
                    className="px-3 h-8 rounded transition-all duration-200 cursor-pointer text-xs font-medium"
                    style={{
                      color: "rgba(255, 0, 255, 0.7)",
                      background: "transparent",
                      border: "1px solid rgba(255, 0, 255, 0.3)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "#f0f";
                      e.currentTarget.style.background =
                        "rgba(255, 0, 255, 0.15)";
                      e.currentTarget.style.borderColor =
                        "rgba(255, 0, 255, 0.6)";
                      e.currentTarget.style.boxShadow =
                        "0 0 15px rgba(255, 0, 255, 0.3)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "rgba(255, 0, 255, 0.7)";
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.borderColor =
                        "rgba(255, 0, 255, 0.3)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    管理
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      <ShortcutsDialog open={showShortcuts} onOpenChange={setShowShortcuts} />
      <SearchDialog open={showSearch} onOpenChange={setShowSearch} />
    </>
  );
}
