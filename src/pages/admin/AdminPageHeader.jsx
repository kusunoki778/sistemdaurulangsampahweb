import Badge from '../../components/common/Badge';

/**
 * Header halaman admin (lencana + judul + aksi kanan).
 * Dipakai bersama oleh semua halaman di src/pages/admin/.
 */
export default function AdminPageHeader({ badges = [], title, subtitle, actions }) {
  return (
    <section
      style={{
        backgroundColor: '#ffffff',
        paddingTop: '32px',
        paddingBottom: '22px',
        borderBottom: '1px solid #E4EAE3',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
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
                fontSize: '1.9rem',
                fontWeight: '800',
                color: '#17291A',
                letterSpacing: '-0.5px',
              }}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                style={{
                  fontSize: '0.9rem',
                  color: '#76877A',
                  marginTop: '6px',
                  maxWidth: '660px',
                  lineHeight: 1.6,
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
                paddingTop: '2px',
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
