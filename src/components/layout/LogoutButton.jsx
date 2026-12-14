import toast from 'react-hot-toast'
import useAuth from '../../hooks/useAuth.js'

function LogoutButton({ className, children, onClick }) {
  const { logout } = useAuth()
  const handleLogout = async () => {
    try {
      await logout()
      toast.dismiss('logout-error')
    } catch {
      // The cookie may still be valid, so reloading the page could log the user back in.
      toast.error((item) => <span>La déconnexion n’a pas pu être terminée. <button type="button" onClick={() => { toast.dismiss(item.id); handleLogout() }} className="font-bold underline">Réessayer</button></span>, { id: 'logout-error', duration: Infinity })
    }
  }
  return <button type="button" onClick={() => { handleLogout(); onClick?.() }} className={className}>{children}</button>
}
export default LogoutButton
