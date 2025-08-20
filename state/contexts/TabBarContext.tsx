import React from 'react';
import CustomTabBar from "@/components/shared/CustomTabBar";

type Props = {
    children: React.ReactNode;
}

const TabBarContext = React.createContext({

});

export const TabBarProvider: React.FC<Props> = ({children}) => {
  return(
    <TabBarContext value={}>
        {children}
        <CustomTabBar />
    </TabBarContext>
  );
};

