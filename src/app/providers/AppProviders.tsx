import { ReactNode } from "react";
import { AuthProvider } from "../../shared/hooks/use-auth";
import { DishModalProvider } from "../../shared/hooks/use-dish-modal";

type AppProvidersProps = {
	children: ReactNode;
};

export const AppProviders = ({ children }: AppProvidersProps) => {
	return (
		<AuthProvider>
			<DishModalProvider>{children}</DishModalProvider>
		</AuthProvider>
	);
};