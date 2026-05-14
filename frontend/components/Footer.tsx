import Link from 'next/link';
import { Github, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border/60 bg-bg-primary/40">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-10 md:flex-row md:items-center">
        <div className="flex items-center gap-2 text-text-muted">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-accent to-purple-500">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </span>
          <span className="text-sm">
            <span className="font-semibold text-text">wildanoel</span> &nbsp;·&nbsp;
            &copy; {new Date().getFullYear()} All rights reserved.
          </span>
        </div>

        <div className="flex items-center gap-5">
          <Link
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-text"
          >
            <Github className="h-4 w-4" />
            GitHub
          </Link>
          <Link
            href="/create"
            className="text-sm text-text-muted transition-colors hover:text-text"
          >
            Create
          </Link>
          <Link
            href="/"
            className="text-sm text-text-muted transition-colors hover:text-text"
          >
            Marketplace
          </Link>
        </div>
      </div>
    </footer>
  );
}
