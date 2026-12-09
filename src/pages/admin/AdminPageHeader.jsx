import Badge from '../../components/common/Badge';

/**
 * Header halaman admin (lencana + judul + aksi kanan).
 * Dipakai bersama oleh semua halaman di src/pages/admin/.
 */
export default function AdminPageHeader({ badges = [], title, subtitle, actions }) {
  return (
    <section
      style={{
        backgroundColor: 'transparent',
        paddingTop: '24px',
        paddingBottom: '6px',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div>
            {badges.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginBottom: '8px',
                }}
              >
                {badges.map((b) => (
                  <Badge key={b.text} variant={b.variant || 'blue'} size="md">
                    {b.text}
                  </Badge>
                ))}
              </div>
            )}
            <h1
              style={{
                fontSize: '1.55rem',
                fontWeight: '800',
                color: '#17291A',
                letterSpacing: '-0.4px',
                lineHeight: 1.2,
              }}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                style={{
                  fontSize: '0.86rem',
                  color: '#6B7D6E',
                  marginTop: '4px',
                  maxWidth: '640px',
                  lineHeight: 1.55,
                }}
              >
                {subtitle}
              </p>
            )}
          </div>

          {actions && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '10px',
                flexWrap: 'wrap',
                marginLeft: 'auto',
              }}
            >
              {actions}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
