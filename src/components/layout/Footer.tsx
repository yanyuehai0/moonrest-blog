export function Footer() {
  return (
    <footer className="border-t">
      <div className="container mx-auto py-6 px-4 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} 我的博客. All rights reserved.</p>
      </div>
    </footer>
  )
}
