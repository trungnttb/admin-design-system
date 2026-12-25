import {
  ChartColumn,
  CircleHelp,
  CreditCard,
  Hexagon,
  LayoutDashboard,
  LogIn,
  Menu,
  Moon,
  Palette,
  Settings,
  Sun,
  Bell,
  TriangleAlert,
  Tags,
  UserCog,
  UserRound,
  type LucideIcon,
} from "lucide-react"
import { useState } from "react"
import { createBrowserRouter, Link, Navigate, Outlet, RouterProvider, useLocation, useNavigate, type RouteObject } from "react-router"

import { AppShell, type ShellNavItem } from "@/components/app-shell"
import { AppToaster } from "@/components/app-toaster"
import { BranchPicker } from "@/components/branch-picker"
import { CommandPalette } from "@/components/command-palette"
import { LanguageMenu } from "@/components/language-menu"
import { NotificationCenter } from "@/components/notification-center"
import { ThemeCustomizer } from "@/components/theme-customizer"
import { Button } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useAppearance } from "@/hooks/use-appearance"
import { initialsOf } from "@/lib/person-name"
import { themeCustomizerLabels } from "@/lib/theme-customizer-labels"

import { useApp, useText } from "./context"
import { BRANCHES } from "./data/branches"
import { ME } from "./data/messages"
import { AssistantPage } from "./assistant"
import { ResetPasswordPage, SignInPage, SignUpPage } from "./auth"
import { BusinessPage, OverviewPage } from "./dashboards"
import { CalendarPage } from "./calendar"
import { ChannelsPage, ChatsPage } from "./chats"
import { BrokenPage, FullErrorPage, ShellErrorPage } from "./errors"
import { HelpPage } from "./help"
import { LANGUAGES } from "./languages"
import { MailPage } from "./mail"
import { WORK_PAGES } from "./pages"
import { PaymentsPage, TransactionsPage } from "./payments"
import { ComparePlansPage, OnePlanPage, PlansPage } from "./plans"
import { AccountPage, AppearancePage, MenuPage, NotificationsPage, ProfilePage } from "./settings"
import { useScrollToTop } from "./use-scroll-to-top"
import { AppStateProvider, useAppData } from "./state"
import { BoardPage, TasksPage } from "./tasks"
import { shellText, type PagePath } from "./text/shell"
import { UsersPage } from "./users"

const DASHBOARDS: [PagePath, LucideIcon][] = [
  ["/", LayoutDashboard],
  ["/business", ChartColumn],
  ["/payments", CreditCard],
]
const AUTH: PagePath[] = ["/sign-in", "/sign-in/split", "/sign-up", "/sign-up/split", "/reset-password", "/reset-password/split"]
const PLANS: PagePath[] = ["/plans", "/plans/compare", "/plans/single"]
const ERRORS: PagePath[] = ["/errors/not-found", "/errors/forbidden", "/errors/failed", "/errors/signed-out", "/errors/maintenance"]
const SETTINGS_YOU: [PagePath, LucideIcon][] = [
  ["/settings/profile", UserRound],
  ["/settings/account", UserCog],
  ["/settings/notifications", Bell],
]
const SETTINGS_APP: [PagePath, LucideIcon][] = [
  ["/settings/appearance", Palette],
  ["/settings/menu", Menu],
]

const ROUTES: RouteObject[] = [
  {
    element: <Shell />,
    children: [
      {
        errorElement: <BrokenPage />,
        children: [
          { index: true, element: <OverviewPage /> },
          { path: "business", element: <BusinessPage /> },
          { path: "payments", element: <PaymentsPage /> },
          { path: "transactions", element: <TransactionsPage /> },
          { path: "mail", element: <MailPage /> },
          { path: "channels", element: <ChannelsPage /> },
          { path: "tasks", element: <TasksPage /> },
          { path: "users", element: <UsersPage /> },
          { path: "chats", element: <ChatsPage /> },
          { path: "calendar", element: <CalendarPage /> },
          { path: "assistant", element: <AssistantPage /> },
          { path: "board", element: <BoardPage /> },
          { path: "plans", element: <PlansPage /> },
          { path: "plans/compare", element: <ComparePlansPage /> },
          { path: "plans/single", element: <OnePlanPage /> },
          { path: "errors/forbidden", element: <ShellErrorPage kind="forbidden" /> },
          { path: "errors/failed", element: <ShellErrorPage kind="failed" /> },
          { path: "settings", element: <Navigate to="/settings/profile" replace /> },
          { path: "settings/profile", element: <ProfilePage /> },
          { path: "settings/account", element: <AccountPage /> },
          { path: "settings/appearance", element: <AppearancePage /> },
          { path: "settings/notifications", element: <NotificationsPage /> },
          { path: "settings/menu", element: <MenuPage /> },
          { path: "help", element: <HelpPage /> },
          { path: "*", element: <ShellErrorPage kind="notFound" /> },
        ],
      },
    ],
  },
  { path: "sign-in", element: <SignInPage key="card" /> },
  { path: "sign-in/split", element: <SignInPage key="split" split /> },
  { path: "sign-up", element: <SignUpPage key="card" /> },
  { path: "sign-up/split", element: <SignUpPage key="split" split /> },
  { path: "reset-password", element: <ResetPasswordPage key="card" /> },
  { path: "reset-password/split", element: <ResetPasswordPage key="split" split /> },
  { path: "errors/signed-out", element: <FullErrorPage kind="signedOut" /> },
  { path: "errors/maintenance", element: <FullErrorPage kind="maintenance" /> },
]

/** `basename` is the address that the app lies under, when that is not the root: "/preview/home". */
export function App({ basename }: { basename?: string }) {
  const { ui } = useApp()
  const [router] = useState(() => createBrowserRouter(ROUTES, { basename }))
  return (
    <AppStateProvider>
      <RouterProvider router={router} />
      <AppToaster labels={ui.toaster} />
    </AppStateProvider>
  )
}

function Shell() {
  const { language, setLanguage, ui, branch, setBranch, hiddenPages } = useApp()
  const { conversations, payments, users } = useAppData()
  const t = useText(shellText)
  const { appearance, resolvedMode, setOption } = useAppearance()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  useScrollToTop()
  const [read, setRead] = useState<ReadonlySet<string>>(new Set())

  const page = (path: PagePath, icon: LucideIcon): ShellNavItem => ({ href: path, label: t.pages[path], icon, active: pathname === path })
  /** `first` names the first page in the menu, when its own name would repeat the label above it. */
  const section = (label: string, icon: LucideIcon, paths: PagePath[], first = t.pages[paths[0]]): ShellNavItem => ({
    href: paths[0],
    label,
    icon,
    active: paths.includes(pathname as PagePath),
    items: paths.map((path, index) => ({ href: path, label: index === 0 ? first : t.pages[path], active: pathname === path })),
  })
  const unread = conversations.reduce((sum, item) => sum + item.unread, 0)
  const paymentPages: PagePath[] = ["/payments", "/transactions"]

  const inSettings = pathname.startsWith("/settings")
  const parent = inSettings && pathname !== "/settings" ? "/settings" : pathname === "/transactions" ? "/payments" : null
  const title = t.pages[pathname as PagePath] ?? ui.notFound.title

  return (
    <AppShell
      layout={appearance.layout}
      navbar={appearance.navbar}
      sidebarVariant={appearance.sidebarVariant}
      sidebarMode={appearance.sidebarMode}
      onSidebarModeChange={(mode) => setOption("sidebarMode", mode)}
      brand={{ name: t.app, caption: t.sample, href: "/", mark: <Hexagon aria-hidden className="size-4" /> }}
      nav={[
        { label: t.groups.dashboards, items: DASHBOARDS.map(([path, icon]) => (path === "/payments" ? section(t.pages[path], icon, paymentPages, t.pages["/"]) : page(path, icon))) },
        {
          label: t.groups.work,
          items: WORK_PAGES.filter(([path]) => !hiddenPages.has(path)).map(([path, icon]) => ({ ...page(path, icon), badge: path === "/chats" && unread > 0 ? unread : undefined })),
        },
        { label: t.groups.samples, items: [section(t.auth, LogIn, AUTH), section(t.pages["/plans"], Tags, PLANS), section(t.errors, TriangleAlert, ERRORS)] },
        { label: t.groups.other, items: [{ ...page("/settings", Settings), href: "/settings/profile", active: inSettings, submenu: "settings" }, page("/help", CircleHelp)] },
      ].filter((group) => group.items.length > 0)}
      submenu={
        inSettings
          ? {
              id: "settings",
              title: t.pages["/settings"],
              nav: [
                { label: t.you, items: SETTINGS_YOU.map(([path, icon]) => page(path, icon)) },
                { label: t.application, items: SETTINGS_APP.map(([path, icon]) => page(path, icon)) },
              ],
            }
          : undefined
      }
      user={{ name: ME, initials: initialsOf(ME), caption: t.role }}
      userMenu={
        <>
          <DropdownMenuItem onClick={() => void navigate("/settings/profile")}>{t.pages["/settings/profile"]}</DropdownMenuItem>
          <DropdownMenuItem onClick={() => void navigate("/sign-in")}>{t.signOut}</DropdownMenuItem>
        </>
      }
      breadcrumb={[...(parent ? [{ label: t.pages[parent], href: parent }] : []), { label: title }]}
      renderLink={({ href, ...rest }) => <Link to={href} {...rest} />}
      labels={ui.appShell}
      actions={
        <>
          <CommandPalette
            labels={ui.commandPalette}
            groups={[
              {
                label: t.groups.dashboards,
                items: [...DASHBOARDS, ["/transactions", CreditCard] as const, ...WORK_PAGES, ...SETTINGS_YOU, ...SETTINGS_APP, ["/help", CircleHelp] as const].map(([path, icon]) => ({
                  id: path,
                  label: t.pages[path],
                  icon,
                  onSelect: () => void navigate(path),
                })),
              },
              { label: t.pages["/users"], items: users.map((user) => ({ id: user.id, label: user.name, hint: user.email, searchOnly: true, onSelect: () => void navigate(`/users?view=${user.id}`) })) },
              { label: t.pages["/transactions"], items: payments.map((item) => ({ id: item.id, label: item.id, hint: item.customer, searchOnly: true, onSelect: () => void navigate(`/transactions?view=${item.id}`) })) },
            ]}
          />
          <BranchPicker
            value={branch}
            onChange={setBranch}
            branches={[{ id: "all", name: t.allBranches }, ...BRANCHES.map((item) => ({ id: item.id, name: item.name[language], detail: item.address }))]}
            labels={ui.branchPicker}
          />
          <NotificationCenter
            items={t.notices.map((notice, index) => ({ id: String(index), title: notice, time: t.ago[index], href: ["/tasks", "/transactions?state=pending", "/calendar"][index], unread: !read.has(String(index)) }))}
            onRead={(ids) => setRead(new Set([...read, ...ids]))}
            renderLink={({ href, ...rest }) => <Link to={href} {...rest} />}
            labels={ui.notificationCenter}
          />
          <LanguageMenu value={language} onChange={setLanguage} languages={LANGUAGES} label={ui.languageMenu} />
          <Button variant="outline" size="icon" className="max-sm:hidden" aria-label={t.toggleMode} title={t.toggleMode} onClick={() => setOption("mode", resolvedMode === "dark" ? "light" : "dark")}>
            {resolvedMode === "dark" ? <Moon aria-hidden /> : <Sun aria-hidden />}
          </Button>
          <ThemeCustomizer labels={themeCustomizerLabels[language]} />
        </>
      }
    >
      <title>{`${title} · ${t.app}`}</title>
      <Outlet />
    </AppShell>
  )
}
