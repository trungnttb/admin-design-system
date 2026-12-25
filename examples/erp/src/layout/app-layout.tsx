import {
  Bell,
  Building2,
  ChartColumn,
  CircleHelp,
  ClipboardCheck,
  CreditCard,
  Hexagon,
  LayoutDashboard,
  LogIn,
  Menu,
  Moon,
  Package,
  Palette,
  Settings,
  ShoppingCart,
  Sun,
  Tags,
  TriangleAlert,
  UserCog,
  UserRound,
  type LucideIcon,
} from "lucide-react"
import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"

import { AppShell, type ShellNavItem } from "@/components/app-shell"
import { BranchPicker } from "@/components/branch-picker"
import { CommandPalette } from "@/components/command-palette"
import { LanguageMenu } from "@/components/language-menu"
import { NotificationCenter } from "@/components/notification-center"
import { ThemeCustomizer } from "@/components/theme-customizer"
import { Button } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useAppearance } from "@/hooks/use-appearance"
import { useI18n } from "@/i18n/use-i18n"
import { initialsOf } from "@/lib/person-name"
import { themeCustomizerLabels } from "@/lib/theme-customizer-labels"
import { useScrollToTop } from "@/app/use-scroll-to-top"
import { useApp, useText } from "@/app/context"
import { usePageAgent } from "@/app/use-page-agent"
import { BRANCHES } from "@/app/branches"
import { ME } from "@/screens/data/messages"
import { LANGUAGES } from "@/app/languages"
import { WORK_PAGES } from "@/app/pages"
import { useAppData } from "@/screens/state"
import { shellText, type PagePath } from "@/app/shell-text"
import { flagOf } from "@/orders/logic"
import { PageOutlet } from "@/layout/page-loading"
import { useOrders } from "@/orders/use-orders"
import { useSuppliers } from "@/suppliers/use-suppliers"

const DASHBOARDS: [PagePath, LucideIcon][] = [
  ["/", LayoutDashboard],
  ["/business", ChartColumn],
  ["/payments", CreditCard],
]
const PURCHASING: [PagePath, LucideIcon][] = [
  ["/purchasing", ClipboardCheck],
  ["/purchase-orders", ShoppingCart],
  ["/suppliers", Building2],
  ["/products", Package],
]
const AUTH: PagePath[] = [
  "/sign-in",
  "/sign-in/split",
  "/sign-up",
  "/sign-up/split",
  "/reset-password",
  "/reset-password/split",
]
const PLANS: PagePath[] = ["/plans", "/plans/compare", "/plans/single"]
const ERRORS: PagePath[] = [
  "/errors/not-found",
  "/errors/forbidden",
  "/errors/failed",
  "/errors/signed-out",
  "/errors/maintenance",
]
const SETTINGS_YOU: [PagePath, LucideIcon][] = [
  ["/settings/profile", UserRound],
  ["/settings/account", UserCog],
  ["/settings/notifications", Bell],
]
const SETTINGS_APP: [PagePath, LucideIcon][] = [
  ["/settings/appearance", Palette],
  ["/settings/menu", Menu],
]

/** The frame of every page: menu, top bar and search. */
export function AppLayout() {
  const { language, setLanguage, ui, branch, setBranch, hiddenPages } = useApp()
  const { conversations, payments, users } = useAppData()
  const { orders, left } = useOrders()
  const { suppliers } = useSuppliers()
  const i18n = useI18n()
  const t = useText(shellText)
  const { appearance, resolvedMode, setOption } = useAppearance()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  useScrollToTop()
  usePageAgent()
  const [read, setRead] = useState<ReadonlySet<string>>(new Set())

  const under = (path: PagePath) =>
    pathname === path || pathname.startsWith(`${path}/`)
  const page = (path: PagePath, icon: LucideIcon): ShellNavItem => ({
    href: path,
    label: t.pages[path],
    icon,
    active: pathname === path,
  })
  const section = (
    label: string,
    icon: LucideIcon,
    paths: PagePath[],
    /** The first page's name in the menu, when its own would repeat the label above it. */
    first = t.pages[paths[0]]
  ): ShellNavItem => ({
    href: paths[0],
    label,
    icon,
    active: paths.includes(pathname as PagePath),
    items: paths.map((path, index) => ({
      href: path,
      label: index === 0 ? first : t.pages[path],
      active: pathname === path,
    })),
  })
  const unread = conversations.reduce((sum, item) => sum + item.unread, 0)
  const pending = orders.filter((order) => order.status === "pending")
  // Built from the orders themselves, so a notice leaves once its order is dealt with.
  const orderNotices = pending.flatMap((order) => {
    const flag = flagOf(order, left)
    if (flag.kind !== "late" && flag.kind !== "over") return []
    return [
      {
        id: order.code,
        title:
          flag.kind === "late"
            ? i18n.t("notice.late", { code: order.code, days: flag.days })
            : i18n.t("notice.over", {
                code: order.code,
                department: i18n.t(`dept.${order.department}`),
              }),
        time: i18n.t("notice.due", { date: i18n.date(order.dueAt) }),
        href: `/purchase-orders/${order.code}`,
        unread: !read.has(order.code),
      },
    ]
  })
  const paymentPages: PagePath[] = ["/payments", "/transactions"]

  const inSettings = pathname.startsWith("/settings")
  const inPurchasing = PURCHASING.some(([path]) => under(path))
  const listAbove = (["/purchase-orders", "/suppliers"] as const).find((path) =>
    pathname.startsWith(`${path}/`)
  )
  const parent =
    inSettings && pathname !== "/settings"
      ? "/settings"
      : pathname === "/transactions"
        ? "/payments"
        : (listAbove ?? null)
  const title =
    t.pages[pathname as PagePath] ??
    (listAbove ? pathname.slice(listAbove.length + 1) : ui.notFound.title)

  return (
    <AppShell
      layout={appearance.layout}
      navbar={appearance.navbar}
      sidebarVariant={appearance.sidebarVariant}
      sidebarMode={appearance.sidebarMode}
      onSidebarModeChange={(mode) => setOption("sidebarMode", mode)}
      brand={{
        name: t.app,
        caption: t.sample,
        href: "/",
        mark: <Hexagon aria-hidden className="size-4" />,
      }}
      nav={[
        {
          label: t.groups.dashboards,
          items: DASHBOARDS.map(([path, icon]) =>
            path === "/payments"
              ? section(t.pages[path], icon, paymentPages, t.pages["/"])
              : page(path, icon)
          ),
        },
        {
          label: t.groups.purchasing,
          items: PURCHASING.map(([path, icon]) => ({
            ...page(path, icon),
            active: under(path),
            badge:
              path === "/purchase-orders" && pending.length > 0
                ? pending.length
                : undefined,
          })),
        },
        {
          label: t.groups.work,
          items: WORK_PAGES.filter(([path]) => !hiddenPages.has(path)).map(
            ([path, icon]) => ({
              ...page(path, icon),
              badge: path === "/chats" && unread > 0 ? unread : undefined,
            })
          ),
        },
        {
          label: t.groups.samples,
          items: [
            section(t.auth, LogIn, AUTH),
            section(t.pages["/plans"], Tags, PLANS),
            section(t.errors, TriangleAlert, ERRORS),
          ],
        },
        {
          label: t.groups.other,
          items: [
            {
              ...page("/settings", Settings),
              href: "/settings/profile",
              active: inSettings,
              submenu: "settings",
            },
            page("/help", CircleHelp),
          ],
        },
      ].filter((group) => group.items.length > 0)}
      submenu={
        inSettings
          ? {
              id: "settings",
              title: t.pages["/settings"],
              nav: [
                {
                  label: t.you,
                  items: SETTINGS_YOU.map(([path, icon]) => page(path, icon)),
                },
                {
                  label: t.application,
                  items: SETTINGS_APP.map(([path, icon]) => page(path, icon)),
                },
              ],
            }
          : undefined
      }
      user={{ name: ME, initials: initialsOf(ME), caption: t.role }}
      userMenu={
        <>
          <DropdownMenuItem
            data-testid="user-menu-profile"
            onClick={() => void navigate("/settings/profile")}
          >
            {t.pages["/settings/profile"]}
          </DropdownMenuItem>
          <DropdownMenuItem
            data-testid="user-menu-sign-out"
            onClick={() => void navigate("/sign-in")}
          >
            {t.signOut}
          </DropdownMenuItem>
        </>
      }
      breadcrumb={[
        ...(parent ? [{ label: t.pages[parent], href: parent }] : []),
        { label: title },
      ]}
      renderLink={({ href, ...rest }) => <Link to={href} {...rest} />}
      labels={ui.appShell}
      actions={
        <>
          <CommandPalette
            labels={{ ...ui.commandPalette, placeholder: t.searchHint }}
            groups={[
              {
                label: t.groups.dashboards,
                items: [
                  ...DASHBOARDS,
                  ...PURCHASING,
                  ["/transactions", CreditCard] as const,
                  ...WORK_PAGES,
                  ...SETTINGS_YOU,
                  ...SETTINGS_APP,
                  ["/help", CircleHelp] as const,
                ].map(([path, icon]) => ({
                  id: path,
                  label: t.pages[path],
                  icon,
                  onSelect: () => void navigate(path),
                })),
              },
              {
                label: t.pages["/suppliers"],
                items: suppliers.map((supplier) => ({
                  id: supplier.code,
                  label: supplier.name,
                  hint: `${supplier.code} ${supplier.taxId ?? ""}`,
                  searchOnly: true,
                  onSelect: () => void navigate(`/suppliers/${supplier.code}`),
                })),
              },
              {
                label: t.pages["/purchase-orders"],
                items: orders.map((order) => ({
                  id: order.code,
                  label: order.code,
                  hint: order.vendor,
                  searchOnly: true,
                  onSelect: () =>
                    void navigate(`/purchase-orders/${order.code}`),
                })),
              },
              {
                label: t.pages["/users"],
                items: users.map((user) => ({
                  id: user.id,
                  label: user.name,
                  hint: user.email,
                  searchOnly: true,
                  onSelect: () => void navigate(`/users?view=${user.id}`),
                })),
              },
              {
                label: t.pages["/transactions"],
                items: payments.map((item) => ({
                  id: item.id,
                  label: item.id,
                  hint: item.customer,
                  searchOnly: true,
                  onSelect: () =>
                    void navigate(`/transactions?view=${item.id}`),
                })),
              },
            ]}
          />
          {/* Orders and suppliers belong to the whole company, so there is no branch to choose there. */}
          {!inPurchasing && (
            <BranchPicker
              value={branch}
              onChange={setBranch}
              branches={[
                { id: "all", name: t.allBranches },
                ...BRANCHES.map((item) => ({
                  id: item.id,
                  name: item.name[language],
                  detail: item.address,
                })),
              ]}
              labels={ui.branchPicker}
            />
          )}
          <NotificationCenter
            items={[
              ...orderNotices,
              ...t.notices.map((notice, index) => ({
                id: String(index),
                title: notice,
                time: t.ago[index],
                href: ["/tasks", "/transactions?state=pending", "/calendar"][
                  index
                ],
                unread: !read.has(String(index)),
              })),
            ]}
            onRead={(ids) => setRead(new Set([...read, ...ids]))}
            renderLink={({ href, ...rest }) => <Link to={href} {...rest} />}
            labels={ui.notificationCenter}
          />
          <LanguageMenu
            value={language}
            onChange={setLanguage}
            languages={LANGUAGES}
            label={ui.languageMenu}
          />
          <Button
            data-testid="toggle-mode"
            variant="outline"
            size="icon"
            className="max-sm:hidden"
            aria-label={t.toggleMode}
            title={t.toggleMode}
            onClick={() =>
              setOption("mode", resolvedMode === "dark" ? "light" : "dark")
            }
          >
            {resolvedMode === "dark" ? (
              <Moon aria-hidden />
            ) : (
              <Sun aria-hidden />
            )}
          </Button>
          <ThemeCustomizer labels={themeCustomizerLabels[language]} />
        </>
      }
    >
      <title>{`${title} · ${t.app}`}</title>
      <PageOutlet />
    </AppShell>
  )
}
