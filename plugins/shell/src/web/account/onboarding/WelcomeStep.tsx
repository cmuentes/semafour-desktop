import { ArrowRightIcon } from "lucide-react";
import { useRef } from "react";

import { Button } from "@semafour/ui/components/button";
import { DialogDescription, DialogTitle } from "@semafour/ui/components/dialog";

import { KiloWelcomeLogo } from "@semafour/ui/components/brand/kilo-welcome-logo";

import { DotGrid } from "./DotGrid";
import "./WelcomeStep.css";

export function WelcomeStep({
	busy = false,
	error = null,
	onContinue,
}: {
	busy?: boolean;
	error?: string | null;
	onContinue: () => void;
}) {
	const logoRef = useRef<HTMLDivElement>(null);

	return (
		<div
			data-qa-id="onboarding-welcome"
			className="relative isolate flex flex-1 flex-col items-center justify-center gap-7 overflow-hidden px-6 pt-12 pb-16 text-center"
		>
			<div aria-hidden="true" className="absolute inset-0 -z-10">
				<DotGrid introOrigin={logoRef} />
			</div>

			<div className="flex flex-col items-center gap-5">
				<div className="welcome-logo-enter">
					<div ref={logoRef}>
						<KiloWelcomeLogo className="text-foreground mb-0" sizeClassName="size-16" />
					</div>
				</div>

				<div className="flex flex-col items-center gap-2">
					{/* DialogTitle renders its children inside the h1. */}
					{/* react-doctor-disable-next-line react-doctor/heading-has-content */}
					<DialogTitle
						render={<h1 />}
						className="welcome-title-enter text-3xl font-medium tracking-tight"
					>
						Welcome to Semafour
					</DialogTitle>
					<DialogDescription className="welcome-subtitle-enter max-w-md text-[15px] text-balance">
						Your agentic workspace for code, data, and models
					</DialogDescription>
				</div>
			</div>

			<div className="welcome-action-enter flex w-full max-w-[400px] flex-col items-center gap-4">
				{error ? (
					<p role="alert" className="text-destructive text-sm" data-qa-id="onboarding-terms-error">
						{error}
					</p>
				) : null}
				<Button
					type="button"
					size="lg"
					disabled={busy}
					onClick={onContinue}
					className="bg-primary-brand text-primary-brand-foreground border-primary-brand-edge hover:bg-primary-brand/90 disabled:bg-muted/60 dark:disabled:bg-card/90 disabled:text-muted-foreground/70 h-10 rounded-xl px-4 text-sm font-medium transition-[scale,background-color,color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] disabled:border-transparent disabled:opacity-100 has-data-[icon=inline-end]:pr-3.5"
					data-qa-id="onboarding-get-started"
				>
					Get started
					<ArrowRightIcon
						data-icon="inline-end"
						className="transition-[translate] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none pointer-fine:group-hover/button:translate-x-0.5 motion-reduce:pointer-fine:group-hover/button:translate-x-0"
					/>
				</Button>
			</div>
		</div>
	);
}
