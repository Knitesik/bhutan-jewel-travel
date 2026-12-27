import { Link } from "@tanstack/react-router";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"a">, "href"> & { href: string };

/**
 * A link to any address on the site or off it. Site pages navigate in place
 * and preload on hover; everything else is a plain link.
 */
export default function SiteLink({ href, ...rest }: Props) {
	if (!href.startsWith("/") || href.startsWith("//")) {
		return <a href={href} {...rest} />;
	}
	const [path, hash] = href.split("#");
	if (path === "/" || path === "") {
		return <Link hash={hash} to="/" {...rest} />;
	}
	if (path === "/blog") {
		return <Link hash={hash} to="/blog" {...rest} />;
	}
	return (
		<Link
			hash={hash}
			params={{ _splat: path.replace(/^\/+|\/+$/gu, "") }}
			to="/$"
			{...rest}
		/>
	);
}
