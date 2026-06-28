import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Settings' };

export default function SettingsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-4xl text-white mb-1">Settings</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your account and preferences</p>
      </div>

      <div className="max-w-2xl space-y-4">

        {/* Account */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-white mb-4">Account</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-2 border-b" style={{ borderColor: 'var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Riot Account</span>
              <span className="font-medium text-white">Connected</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b" style={{ borderColor: 'var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Token Status</span>
              <span className="text-xs px-2 py-1 rounded-full" style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e' }}>
                Active
              </span>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-white mb-4">Notifications</h2>
          <div className="space-y-3">
            {[
              'Skin appears in store',
              'Store daily reset',
              'Rank up',
              'Rank down',
              'Night Market available',
            ].map(label => (
              <div key={label} className="flex justify-between items-center py-2">
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</span>
                <label className="relative inline-block w-10 h-5 cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-10 h-5 rounded-full transition-colors"
                       style={{ background: 'var(--bg-surface)' }}>
                    <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 left-0.5 transition-transform peer-checked:translate-x-5" />
                  </div>
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-white mb-4">Privacy</h2>
          <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
            Your Riot tokens are encrypted at rest using AES-256-GCM. We never store your Riot password.
            Match data is cached temporarily and never shared with third parties.
          </p>
          <div className="space-y-2">
            <button className="btn btn-ghost text-sm w-full justify-start text-left">
              Download my data
            </button>
            <button className="btn w-full justify-start text-sm py-2.5 px-4"
                    style={{ background: 'rgba(255,70,85,0.1)', color: '#FF4655', border: '1px solid rgba(255,70,85,0.3)', borderRadius: 6 }}>
              Delete account
            </button>
          </div>
        </div>

        {/* Sign out */}
        <form action="/api/auth/logout" method="post">
          <button type="submit" className="btn btn-ghost w-full py-3">
            Sign out of HarshVLR
          </button>
        </form>
      </div>
    </div>
  );
}
