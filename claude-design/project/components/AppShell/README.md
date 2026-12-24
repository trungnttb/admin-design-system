# AppShell

The frame every admin screen sits in: sidebar, top bar, content.

- The sidebar holds the project's mark and name, then groups of modules. A badge there counts work waiting for this user.
- A module can have pages under it. They show while that module is open.
- A part of the app with many pages, such as settings, has a menu of its own. It takes the place of the main one, starts with "Quay lại menu chính" and shows its name. Going back changes only the menu. The item that leads there has an arrow. The preview shows both menus.
- The person's name at the bottom opens their menu: profile, sign out.
- The top bar holds the breadcrumb, search, branch, language, light or dark, and the Theme Customizer. The page's own actions sit beside its title.
- The branch in the top bar applies to every page. Only the branches the person may see are listed, "Tất cả chi nhánh" first.
- Users can change the sidebar (default, inset, floating; full, icons, hidden), the top bar (sticky, floating, static) and the content width. Design for the default.
- Under 768px the sidebar becomes a drawer.
- Classes: `ui-shell`, `ui-sidebar`, `ui-brand`, `ui-nav`, `ui-main`, `ui-topbar`, `ui-content`. In code: `app-shell`.
