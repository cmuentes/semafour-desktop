import { ServerIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { KernelClipboard, KernelOs } from "@semafour/kernel";
import { useDomainObject, useDomainObjectState } from "@semafour/kernel/web";
import type { ComposerContext } from "@semafour/plugin-chat/contracts";
import { Notifications } from "@semafour/plugin-shell/contracts";
import { Button } from "@semafour/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@semafour/ui/components/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@semafour/ui/components/tooltip";
import { cn } from "@semafour/ui/lib/utils";

import { MobileBridge, type MobileBridgeState } from "../contracts";

const idle: MobileBridgeState = { running: false, urls: [], error: null };

const selectBridge = (state: MobileBridgeState): MobileBridgeState => state;

export function MobileServerMenu(context: ComposerContext) {
	const bridge = useDomainObject(MobileBridge);
	const clipboard = useDomainObject(KernelClipboard);
	const os = useDomainObject(KernelOs);
	const notifications = useDomainObject(Notifications);
	const state = useDomainObjectState(MobileBridge, selectBridge) ?? idle;
	const [open, setOpen] = useState(false);
	const directory = context.directory;
	const chatId = context.chatId;

	useEffect(() => {
		void bridge?.methods.setTarget({ directory, chatId });
	}, [bridge, directory, chatId]);

	const url = state.urls.at(0) ?? null;

	const toggle = () => {
		void bridge?.methods.toggle(undefined);
	};

	const copy = async () => {
		if (!url) return;
		await clipboard?.methods.writeText({ text: url });
		await notifications?.methods.toast({ title: "URL copied" });
	};

	const openUrl = () => {
		if (!url) return;
		void os?.methods.openExternal({ url });
	};

	return (
		<DropdownMenu open={open} onOpenChange={setOpen}>
			<Tooltip disabled={open}>
				<TooltipTrigger
					render={
						<DropdownMenuTrigger
							render={
								<Button
									type="button"
									variant="ghost"
									size="icon"
									aria-label="Mobile Connection Settings"
									data-qa-id="kilo-mobile-server"
									data-running={state.running ? "true" : "false"}
									className={cn("size-7 rounded-full p-1", state.running && "text-primary")}
								>
									<ServerIcon className="size-4.5 stroke-[1.5px]" />
								</Button>
							}
						/>
					}
				/>
				<TooltipContent side="bottom">Mobile Connection Settings</TooltipContent>
			</Tooltip>
			<DropdownMenuContent align="end" side="bottom" data-qa-id="kilo-mobile-server-menu">
				<DropdownMenuItem data-qa-id="kilo-mobile-server-toggle" onClick={toggle}>
					{state.running ? "Close mobile server" : "Open mobile server"}
				</DropdownMenuItem>
				{state.error ? (
					<DropdownMenuGroup>
						<DropdownMenuLabel data-qa-id="kilo-mobile-server-error">
							{state.error}
						</DropdownMenuLabel>
					</DropdownMenuGroup>
				) : null}
				{state.running && url ? (
					<DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuLabel data-qa-id="kilo-mobile-server-url">
							Open this URL on your phone (same network)
						</DropdownMenuLabel>
						<DropdownMenuItem data-qa-id="kilo-mobile-server-copy" onClick={() => void copy()}>
							Copy URL
						</DropdownMenuItem>
						<DropdownMenuItem data-qa-id="kilo-mobile-server-open" onClick={openUrl}>
							Open URL
						</DropdownMenuItem>
					</DropdownMenuGroup>
				) : null}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
