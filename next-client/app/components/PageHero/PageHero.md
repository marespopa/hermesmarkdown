# PageHero

Description: The opening of every public page: Documentation, Contact, Terms and Privacy Policy. One left-aligned headline (`text-5xl md:text-7xl`, bold, plain: no italics or second colour), an intro line, an optional "← Back" button above and optional children below (the docs' search field, the contact email button). Keeps the four pages' heroes identical.

Props: `title`, `intro`, `showBack?`, `backLabel?` (the Back button's text, "← Back" by default; German pages pass "← Zurück"), `children?`, `className?`.

Dependencies: `Button`, `useRouter` (Back goes to the previous page).
