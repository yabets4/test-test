import PortalProvider from './customerPortal/PortalProvider';
import PortalLayout from './customerPortal/PortalLayout';

const CustomerPortalApp = () => {
    return (
        <PortalProvider>
            <PortalLayout />
        </PortalProvider>
    );
};

export default CustomerPortalApp;
