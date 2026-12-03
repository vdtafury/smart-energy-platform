import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell site-footer__inner">
        <Brand />
        <p>Advanced Software Engineering × Data Warehousing</p>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
