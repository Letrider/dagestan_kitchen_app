import {
	createContext,
	ReactNode,
	useContext,
	useMemo,
	useState,
} from 'react';

type DishModalContextValue = {
	activeDishId: string | null;
	isOpen: boolean;
	openDishModal: (dishId: string) => void;
	closeDishModal: () => void;
	resetDishModal: () => void;
};

const DishModalContext = createContext<DishModalContextValue | null>(null);

export const DishModalProvider = ({ children }: { children: ReactNode; }) => {
	const [activeDishId, setActiveDishId] = useState<string | null>(null);
	const [isOpen, setIsOpen] = useState(false);

	const value = useMemo<DishModalContextValue>(
		() => ({
			activeDishId,
			isOpen,
			openDishModal: (dishId: string) => {
				setActiveDishId(dishId);
				setIsOpen(true);
			},
			closeDishModal: () => {
				setIsOpen(false);
			},
			resetDishModal: () => {
				setIsOpen(false);
				setActiveDishId(null);
			},
		}),
		[activeDishId, isOpen],
	);

	return <DishModalContext.Provider value={value}>{children}</DishModalContext.Provider>;
};

export const useDishModal = () => {
	const context = useContext(DishModalContext);

	if (!context) {
		throw new Error('useDishModal must be used inside DishModalProvider');
	}

	return context;
};