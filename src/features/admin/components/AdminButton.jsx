const VARIANTS = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  secondary: 'border border-slate-300 bg-white hover:bg-slate-50',
  danger: 'bg-rose-700 text-white hover:bg-rose-800',
}
function AdminButton({ variant = 'secondary', type = 'button', className = '', ...props }) { return <button type={type} className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`} {...props}/> }
export default AdminButton
