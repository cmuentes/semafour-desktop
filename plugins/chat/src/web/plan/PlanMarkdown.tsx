import { MarkdownContent } from "@semafour/ui/components/markdown-content";
import { createMermaidMarkdownExtension } from "@semafour/ui/components/mermaid-diagram";
import { cn } from "@semafour/ui/lib/utils";
import type { FC } from "react";

import "./plan-document.css";

const extensions = [createMermaidMarkdownExtension()];

type PlanMarkdownProps = {
	text: string;
	className?: string;
};

export const PlanMarkdown: FC<PlanMarkdownProps> = ({ text, className }) => {
	return (
		<MarkdownContent
			className={cn("plan-document", className)}
			data-slot="plan-markdown"
			extensions={extensions}
			text={text}
		/>
	);
};
