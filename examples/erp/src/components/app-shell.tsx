import { ArrowLeft, ChevronRight, ChevronsUpDown, type LucideIcon } from "lucide-react"
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import type { RenderLink, RenderLinkProps } from "@/lib/link"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface ShellNavItem {
  href: string
  label: string
  icon: LucideIcon
  badge?: ReactNode
  active?: boolean
  /** Pages under this one. They show while this item or one of them is active. */
  items?: { href: string; label: string; active?: boolean }[]
  /** The id of the submenu this item leads to, such as "settings". */
  submenu?: string
}

export interface ShellNavGroup {
  label: string
  items: ShellNavItem[]
}

export interface AppShellProps extends TestIdProps {
  brand: { name: string; caption?: string; href: string; mark: ReactNode }
  nav: ShellNavGroup[]
  /** While the page belongs to a part of the app with a menu of its own, that menu takes the place of `nav`. Work it out
   *  from the address, so that a link into the part opens with the right menu. Going back only changes the menu, not the page. */
  submenu?: { id: string; title: string; nav: ShellNavGroup[] }
  user?: { name: string; caption?: string; initials: string }
  /** DropdownMenuItems for the person signed in: profile, sign out. */
  userMenu?: ReactNode
  /** From the top down. The last one is this page. */
  breadcrumb: { label: string; href?: string }[]
  /** Controls at the right of the top bar. */
  actions?: ReactNode
  /** The matching options from useAppearance(), or fixed values. */
  layout?: "centered" | "full"
  navbar?: "sticky" | "floating" | "static"
  sidebarVariant?: "sidebar" | "inset" | "floating"
  sidebarMode?: "expanded" | "icon" | "hidden"
  onSidebarModeChange: (mode: "expanded" | "icon" | "hidden") => void
  /** Returns the router's own link, for example ({ href, ...rest }) => <Link to={href} {...rest} />. */
  renderLink: RenderLink
  labels: { /** Names the sidebar for screen readers. */ menu?: string; toggleSidebar: string; breadcrumb: string; skipToContent: string; /** Needed with submenu. */ backToMenu?: string }
  children: ReactNode
}

export function AppShell({
  layout = "full",
  navbar = "sticky",
  sidebarVariant = "sidebar",
  sidebarMode = "expanded",
  onSidebarModeChange,
  children,
  "data-testid": test = "app-shell",
  ...props
}: AppShellProps) {
  const content = useRef<HTMLDivElement>(null)
  // The top bar's button opens the sidebar and folds it back the way the user had it: to icons, or away.
  const [folded, setFolded] = useState<"icon" | "hidden">(sidebarMode === "hidden" ? "hidden" : "icon")
  if (sidebarMode !== "expanded" && sidebarMode !== folded) setFolded(sidebarMode)

  return (
    <SidebarProvider
      data-testid={test}
      open={sidebarMode === "expanded"}
      onOpenChange={(open) => onSidebarModeChange(open ? "expanded" : folded)}
    >
      <a
        href="#content"
        data-testid={testId(test, "skip-link")}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        onClick={(event) => {
          event.preventDefault()
          content.current?.focus()
        }}
      >
        {props.labels.skipToContent}
      </a>
      <ShellSidebar test={test} variant={sidebarVariant} collapsible={folded === "hidden" ? "offcanvas" : "icon"} {...props} />
      <SidebarInset className="min-w-0">
        <header
          data-testid={testId(test, "top-bar")}
          data-navbar={navbar}
          className={cn(
            "z-20 flex h-14 shrink-0 items-center gap-2 bg-background px-4",
            navbar !== "floating" && "border-b",
            navbar !== "static" && "sticky top-0",
            navbar === "floating" && "top-3 mx-4 mt-3 rounded-xl border bg-card shadow-sm md:mx-6",
            navbar === "sticky" && sidebarVariant === "inset" && "rounded-t-xl"
          )}
        >
          <SidebarTrigger data-testid={testId(test, "sidebar-toggle")} aria-label={props.labels.toggleSidebar} title={props.labels.toggleSidebar} />
          <Breadcrumb data-testid={testId(test, "breadcrumb")} aria-label={props.labels.breadcrumb} className="mr-auto min-w-0 md:shrink-0">
            <BreadcrumbList className="flex-nowrap">
              {props.breadcrumb.map(({ label, href }, index) => {
                const last = index === props.breadcrumb.length - 1
                return (
                  <Fragment key={href ?? label}>
                    <BreadcrumbItem className={cn("truncate", !last && "max-sm:hidden")}>
                      {last ? <BreadcrumbPage>{label}</BreadcrumbPage> : href ? <BreadcrumbLink render={props.renderLink({ href, children: label, "data-testid": testId(test, "breadcrumb", index) })} /> : label}
                    </BreadcrumbItem>
                    {!last && <BreadcrumbSeparator className="max-sm:hidden" />}
                  </Fragment>
                )
              })}
            </BreadcrumbList>
          </Breadcrumb>
          {props.actions}
        </header>
        <div ref={content} id="content" data-testid={testId(test, "content")} tabIndex={-1} className={cn("w-full flex-1 p-4 outline-none md:p-6", layout === "centered" && "mx-auto max-w-6xl")}>{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

/** A component, so that the button around it can add its own props, its children among them. */
function ShellLink({ renderLink, children, ...props }: Omit<RenderLinkProps, "children"> & Partial<Pick<RenderLinkProps, "children">> & Pick<AppShellProps, "renderLink">) {
  return renderLink({ ...props, children })
}

function ShellSidebar({
  test,
  variant,
  collapsible,
  brand,
  nav,
  submenu,
  user,
  userMenu,
  renderLink,
  labels,
}: Pick<AppShellProps, "brand" | "nav" | "submenu" | "user" | "userMenu" | "renderLink" | "labels"> & {
  test: string
  variant: AppShellProps["sidebarVariant"]
  collapsible: "offcanvas" | "icon"
}) {
  const { setOpenMobile, state, isMobile } = useSidebar()
  /** Folded to icons, the pages under an item are out of sight, so the item itself stands for them. */
  const iconsOnly = collapsible === "icon" && state === "collapsed" && !isMobile
  /** The submenu the user went back from. It opens again once they have left that part, or choose its item. */
  const [left, setLeft] = useState<string | null>(null)
  if (left !== null && left !== submenu?.id) setLeft(null)
  const inside = submenu !== undefined && left === null
  const shown = inside ? submenu.nav : nav

  // The item that was pressed is gone with its menu, so the keyboard goes on from the matching place in the other one.
  const menu = useRef<HTMLDivElement>(null)
  const refocus = useRef<string | null>(null)
  const shownId = inside ? submenu.id : null
  useEffect(() => {
    if (refocus.current === null) return
    menu.current?.querySelector<HTMLElement>(shownId === null ? `[data-submenu="${CSS.escape(refocus.current)}"] a` : "[data-menu-back]")?.focus()
    refocus.current = null
  }, [shownId])
  const person = user && (
    <>
      <Avatar aria-hidden className="size-8">
        <AvatarFallback>{user.initials}</AvatarFallback>
      </Avatar>
      <span className="grid text-left text-sm leading-tight whitespace-nowrap group-data-[collapsible=icon]:hidden">
        <span className="font-medium">{user.name}</span>
        {user.caption && <span className="text-xs text-muted-foreground">{user.caption}</span>}
      </span>
    </>
  )
  return (
    <Sidebar role="navigation" aria-label={labels.menu} data-testid={testId(test, "sidebar")} variant={variant} collapsible={collapsible}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={renderLink({
                href: brand.href,
                "data-testid": testId(test, "brand"),
                children: (
                  <>
                    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
                      {brand.mark}
                    </span>
                    <span className="grid leading-tight">
                      <span className="font-semibold">{brand.name}</span>
                      {brand.caption && <span className="text-xs text-muted-foreground">{brand.caption}</span>}
                    </span>
                  </>
                ),
              })}
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent ref={menu} key={shownId ?? "main"} className="animate-in duration-150 fade-in">
        {inside && (
          <SidebarGroup className="pb-0">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  data-menu-back
                  data-testid={testId(test, "menu-back")}
                  tooltip={labels.backToMenu}
                  className="text-muted-foreground"
                  onClick={() => {
                    refocus.current = submenu.id
                    setLeft(submenu.id)
                  }}
                >
                  <ArrowLeft aria-hidden />
                  <span>{labels.backToMenu}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <h2 className="px-2 pt-3 text-base font-semibold group-data-[collapsible=icon]:hidden">{submenu.title}</h2>
          </SidebarGroup>
        )}
        {shown.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const childActive = item.items?.some((child) => child.active) ?? false
                  // One mark for the current page: on the page itself where it shows, else on the item above it.
                  const marked = childActive ? iconsOnly : item.active
                  return (
                    <SidebarMenuItem key={item.href} data-submenu={item.submenu}>
                      <SidebarMenuButton
                        isActive={marked}
                        className={cn(childActive && "font-medium")}
                        tooltip={item.label}
                        render={
                          <ShellLink
                            renderLink={renderLink}
                            href={item.href}
                            data-testid={testId(test, item.items ? "nav-group" : "nav", item.href)}
                            aria-current={marked ? "page" : undefined}
                            onClick={() => {
                              if (!item.submenu) return setOpenMobile(false)
                              // On a phone the sidebar stays open, to show the menu that was asked for.
                              refocus.current = item.submenu
                              setLeft(null)
                            }}
                          />
                        }
                      >
                        <item.icon aria-hidden />
                        <span>{item.label}</span>
                        {item.submenu && <ChevronRight aria-hidden className="ml-auto group-data-[collapsible=icon]:hidden" />}
                      </SidebarMenuButton>
                      {item.badge != null && <SidebarMenuBadge data-testid={testId(test, "nav-badge", item.href)}>{item.badge}</SidebarMenuBadge>}
                      {item.items && (item.active || childActive) && (
                        // shadcn moves the list 1px to the right. Without a margin there, the menu would scroll sideways by it.
                        <SidebarMenuSub className="mr-0 translate-x-0 gap-0 pr-0">
                          {item.items.map((child) => (
                            <SidebarMenuSubItem key={child.href}>
                              <SidebarMenuSubButton
                                isActive={child.active}
                                className="h-8 data-active:font-medium"
                                render={renderLink({
                                  href: child.href,
                                  "data-testid": testId(test, "nav", child.href),
                                  "aria-current": child.active ? "page" : undefined,
                                  onClick: () => setOpenMobile(false),
                                  children: <span>{child.label}</span>,
                                })}
                              />
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      )}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      {user && (
        <SidebarFooter>
          {userMenu ? (
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton size="lg" data-testid={testId(test, "user")} />}>
                {person}
                <ChevronsUpDown aria-hidden className="ml-auto" />
              </DropdownMenuTrigger>
              <DropdownMenuContent data-testid={testId(test, "user-menu")} side="top" align="start" className="min-w-56">
                {userMenu}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2 overflow-hidden p-2 group-data-[collapsible=icon]:p-0">{person}</div>
          )}
        </SidebarFooter>
      )}
    </Sidebar>
  )
}
