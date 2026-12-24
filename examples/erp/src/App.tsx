import type { ComponentType } from "react"
import { createBrowserRouter, Navigate, RouterProvider } from "react-router"

import { AppToaster } from "@/components/app-toaster"
import { AppearanceProvider } from "@/components/appearance-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { I18nProvider } from "@/i18n/i18n-provider"
import { useI18n } from "@/i18n/use-i18n"
import { AppLayout } from "@/layout/app-layout"
import { FirstPageLoading } from "@/layout/page-loading"
import { BrokenPage, FullErrorPage, ShellErrorPage } from "@/screens/errors"
import { AppProvider } from "@/app/context"
import { AppStateProvider } from "@/screens/state"
import { OrdersProvider } from "@/orders/orders-provider"
import { SuppliersProvider } from "@/suppliers/suppliers-provider"

import { appearanceConfig } from "./appearance-config"

/** Loads a page's code when someone first opens it, so the first screen does not wait for the rest. */
function page<Name extends string, Props extends object>(
  load: () => Promise<Record<Name, ComponentType<Props>>>,
  name: Name,
  props?: Props
) {
  return async () => {
    const Page: ComponentType<Props> = (await load())[name]
    return { Component: () => <Page {...(props as Props)} /> }
  }
}

const Nothing = () => null

const router = createBrowserRouter(
  [
    {
      HydrateFallback: Nothing,
      children: [
        {
          element: <AppLayout />,
          children: [
            {
              errorElement: <BrokenPage />,
              // The frame shows at once, and the page in it when its code is there.
              HydrateFallback: FirstPageLoading,
              children: [
                {
                  index: true,
                  lazy: page(
                    () => import("@/screens/dashboards"),
                    "OverviewPage"
                  ),
                },
                {
                  path: "purchasing",
                  lazy: page(
                    () => import("@/dashboard/dashboard-page"),
                    "DashboardPage"
                  ),
                },
                {
                  path: "purchase-orders",
                  lazy: page(
                    () => import("@/orders/orders-page"),
                    "OrdersPage"
                  ),
                },
                {
                  path: "purchase-orders/new",
                  lazy: page(
                    () => import("@/orders/order-form-page"),
                    "OrderFormPage"
                  ),
                },
                {
                  path: "purchase-orders/:code",
                  lazy: page(
                    () => import("@/orders/order-detail-page"),
                    "OrderDetailPage"
                  ),
                },
                {
                  path: "suppliers",
                  lazy: page(
                    () => import("@/suppliers/suppliers-page"),
                    "SuppliersPage"
                  ),
                },
                {
                  path: "suppliers/:code",
                  lazy: page(
                    () => import("@/suppliers/supplier-detail-page"),
                    "SupplierDetailPage"
                  ),
                },
                {
                  path: "products",
                  lazy: page(
                    () => import("@/screens/products"),
                    "ProductsPage"
                  ),
                },
                {
                  path: "shifts",
                  lazy: page(() => import("@/screens/shifts"), "ShiftsPage"),
                },
                {
                  path: "business",
                  lazy: page(
                    () => import("@/screens/dashboards"),
                    "BusinessPage"
                  ),
                },
                {
                  path: "payments",
                  lazy: page(
                    () => import("@/screens/payments"),
                    "PaymentsPage"
                  ),
                },
                {
                  path: "transactions",
                  lazy: page(
                    () => import("@/screens/payments"),
                    "TransactionsPage"
                  ),
                },
                {
                  path: "mail",
                  lazy: page(() => import("@/screens/mail"), "MailPage"),
                },
                {
                  path: "channels",
                  lazy: page(() => import("@/screens/chats"), "ChannelsPage"),
                },
                {
                  path: "tasks",
                  lazy: page(() => import("@/screens/tasks"), "TasksPage"),
                },
                {
                  path: "users",
                  lazy: page(() => import("@/screens/users"), "UsersPage"),
                },
                {
                  path: "chats",
                  lazy: page(() => import("@/screens/chats"), "ChatsPage"),
                },
                {
                  path: "calendar",
                  lazy: page(
                    () => import("@/screens/calendar"),
                    "CalendarPage"
                  ),
                },
                {
                  path: "assistant",
                  lazy: page(
                    () => import("@/screens/assistant"),
                    "AssistantPage"
                  ),
                },
                {
                  path: "board",
                  lazy: page(() => import("@/screens/tasks"), "BoardPage"),
                },
                {
                  path: "plans",
                  lazy: page(() => import("@/screens/plans"), "PlansPage"),
                },
                {
                  path: "plans/compare",
                  lazy: page(
                    () => import("@/screens/plans"),
                    "ComparePlansPage"
                  ),
                },
                {
                  path: "plans/single",
                  lazy: page(() => import("@/screens/plans"), "OnePlanPage"),
                },
                {
                  path: "errors/forbidden",
                  element: <ShellErrorPage kind="forbidden" />,
                },
                {
                  path: "errors/failed",
                  element: <ShellErrorPage kind="failed" />,
                },
                {
                  path: "settings",
                  element: <Navigate to="/settings/profile" replace />,
                },
                {
                  path: "settings/profile",
                  lazy: page(() => import("@/screens/settings"), "ProfilePage"),
                },
                {
                  path: "settings/account",
                  lazy: page(() => import("@/screens/settings"), "AccountPage"),
                },
                {
                  path: "settings/appearance",
                  lazy: page(
                    () => import("@/screens/settings"),
                    "AppearancePage"
                  ),
                },
                {
                  path: "settings/notifications",
                  lazy: page(
                    () => import("@/screens/settings"),
                    "NotificationsPage"
                  ),
                },
                {
                  path: "settings/menu",
                  lazy: page(() => import("@/screens/settings"), "MenuPage"),
                },
                {
                  path: "help",
                  lazy: page(() => import("@/screens/help"), "HelpPage"),
                },
                { path: "*", element: <ShellErrorPage kind="notFound" /> },
              ],
            },
          ],
        },
        {
          path: "sign-in",
          lazy: page(() => import("@/screens/auth"), "SignInPage"),
        },
        {
          path: "sign-in/split",
          lazy: page(() => import("@/screens/auth"), "SignInPage", {
            split: true,
          }),
        },
        {
          path: "sign-up",
          lazy: page(() => import("@/screens/auth"), "SignUpPage"),
        },
        {
          path: "sign-up/split",
          lazy: page(() => import("@/screens/auth"), "SignUpPage", {
            split: true,
          }),
        },
        {
          path: "reset-password",
          lazy: page(() => import("@/screens/auth"), "ResetPasswordPage"),
        },
        {
          path: "reset-password/split",
          lazy: page(() => import("@/screens/auth"), "ResetPasswordPage", {
            split: true,
          }),
        },
        {
          path: "errors/signed-out",
          element: <FullErrorPage kind="signedOut" />,
        },
        {
          path: "errors/maintenance",
          element: <FullErrorPage kind="maintenance" />,
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL }
)

export default function App() {
  return (
    <AppearanceProvider config={appearanceConfig}>
      <I18nProvider>
        <OrdersProvider>
          <SuppliersProvider>
            <AppProvider>
              <AppStateProvider>
                <TooltipProvider>
                  <RouterProvider router={router} />
                  <Toasts />
                </TooltipProvider>
              </AppStateProvider>
            </AppProvider>
          </SuppliersProvider>
        </OrdersProvider>
      </I18nProvider>
    </AppearanceProvider>
  )
}

function Toasts() {
  const { ui } = useI18n()
  return <AppToaster labels={ui.toaster} />
}
