import { THEME_STORAGE_KEY } from "@/lib/theme";

/**
 * Applies the stored theme (or the OS preference) before first paint. Kept as a
 * plain server component — and rendered as the first node in <body> — so the
 * inline script is part of the initial HTML and never re-rendered by React.
 */
export function ThemeScript() {
  const code = `(function(){try{var s=localStorage.getItem('${THEME_STORAGE_KEY}');var t=(s==='light'||s==='dark')?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var d=document.documentElement;d.setAttribute('data-theme',t);d.style.colorScheme=t;}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
