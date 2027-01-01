/** Flag picture (emoji flags don't show on Windows). Decorative: the country's name is always written next to it. */
export function Flag({ code, className = "h-5" }: { code: string | null | undefined; className?: string }) {
  if (!code) return null;
  // eslint-disable-next-line @next/next/no-img-element -- tiny SVG, nothing to optimize
  return <img src={`/flags/${code}.svg`} alt="" width={30} height={20} className={`inline-block aspect-[3/2] w-auto shrink-0 rounded-[3px] object-cover shadow-[0_0_0_1px_rgb(0_0_0/0.14)] ${className}`} />;
}
