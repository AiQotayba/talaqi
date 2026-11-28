import { redirect } from 'next/navigation';
import Headers from './config';
import { Header } from './AdminHeader';
import AdminShell from './AdminShell';

export { Header };

export default async function Layout({ children }: { children: React.ReactNode }) {
    const headers: any = await Headers();

    if (!headers?.Authorization) {
        redirect('/auth?route=login');
    }

    return (
        <AdminShell>
            {children}
        </AdminShell>
    );
}
