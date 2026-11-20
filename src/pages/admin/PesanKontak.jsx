import { useState, useEffect } from 'react';
import { Eye, Trash2, RefreshCw, Inbox } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/admin/DataTable';
import { formatDate } from '../../utils/helpers';
import { getAdminPesanApi, markPesanReadApi, deletePesanApi } from '../../api/admin';
import { useConfirm } from '../../hooks/useConfirm';
import AdminPageHeader from './AdminPageHeader';

/**
 * Pesan Kontak dari pengunjung (form kontak halaman publik), /admin/pesan
 */
export default function PesanKontak({ showToast, showSuccess }) {
  const confirm = useConfirm();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const loadMessagesData = () =>
    getAdminPesanApi()
      .then((data) => {
        setMessages(data);
        setLoading(false);
        return data;
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
        return [];
      });

  useEffect(() => {
    loadMessagesData();
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    loadMessagesData().then((data) => {
      if (showToast) showToast(`Berhasil memuat ${data.length} pesan.`, 'success');
    });
  };

  // Baca pesan → tandai sudah dibaca, badge sidebar ikut diperbarui
  const handleViewMessage = async (msg) => {
    setSelectedMessage(msg);
    if (msg.status_baca === 'Belum Dibaca') {
      try {
        await markPesanReadApi(msg.id);
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, status_baca: 'Dibaca' } : m))
        );
        window.dispatchEvent(new Event('livora:stats-changed'));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeleteMessage = async (id) => {
    if (
      await confirm({
        title: 'Hapus pesan kontak?',
        message: 'Pesan yang dihapus tidak dapat dikembalikan.',
        confirmText: 'Hapus',
        danger: true,
      })
    ) {
      try {
        await deletePesanApi(id);
        // Aksi mayor: tampilkan pop-up sukses alih-alih toast
        if (showSuccess) showSuccess('Berhasil Dihapus', 'Pesan berhasil dihapus.');
        setMessages((prev) => prev.filter((m) => m.id !== id));
        if (selectedMessage?.id === id) setSelectedMessage(null);
        window.dispatchEvent(new Event('livora:stats-changed'));
      } catch (err) {
        if (showToast) showToast(err.message || 'Gagal menghapus pesan', 'error');
      }
    }
  };

  // Kolom tabel baku: pengirim, subjek + pesan ringkas, waktu, status, dan aksi baris.
  const columns = [
    {
      key: 'nama',
      label: 'Pengirim',
      minWidth: '200px',
      render: (msg) => (
        <div>
          <div style={{ fontWeight: '700', color: '#17291A' }}>{msg.nama}</div>
          <div style={{ fontSize: '0.78rem', color: '#76877A' }}>
            {msg.email} • {msg.telepon}
          </div>
        </div>
      ),
    },
    {
      key: 'subjek',
      label: 'Subjek & Pesan',
      minWidth: '280px',
      render: (msg) => (
        <div>
          <div
            style={{
              fontWeight: '600',
              color: '#3C4A3E',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '300px',
            }}
          >
            {msg.subjek}
          </div>
          <div
            style={{
              fontSize: '0.8rem',
              color: '#9AAB9D',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '300px',
            }}
          >
            {msg.pesan}
          </div>
        </div>
      ),
    },
    {
      key: 'tanggal_kirim',
      label: 'Waktu',
      nowrap: true,
      render: (msg) => (
        <span style={{ color: '#76877A', fontSize: '0.85rem' }}>
          {formatDate(msg.tanggal_kirim || msg.created_at)}
        </span>
      ),
    },
    {
      key: 'status_baca',
      label: 'Status',
      nowrap: true,
      render: (msg) => (
        <Badge variant={msg.status_baca === 'Belum Dibaca' ? 'danger' : 'gray'} size="sm">
          {msg.status_baca}
        </Badge>
      ),
    },
    {
      key: 'aksi',
      label: 'Aksi',
      align: 'right',
      nowrap: true,
      render: (msg) => (
        <div style={{ display: 'inline-flex', gap: '8px' }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleViewMessage(msg)}
            leftIcon={<Eye size={14} />}
          >
            Baca
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDeleteMessage(msg.id)}>
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ backgroundColor: '#F3F5F2', minHeight: '85vh', paddingBottom: '80px' }}>
      <AdminPageHeader
        badges={[{ text: 'Kotak Masuk', variant: 'blue' }]}
        title="Pesan Kontak Pengunjung"
        subtitle="Daftar pesan dan formulir kontak yang dikirim melalui halaman /kontak website."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            leftIcon={<RefreshCw size={14} />}
          >
            Segarkan Data
          </Button>
        }
      />

      <div className="container" style={{ marginTop: '28px' }}>
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#17291A' }}>
            Pesan Masuk dari Pengunjung
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#76877A' }}>
            Klik &quot;Baca&quot; untuk melihat isi pesan (otomatis ditandai sudah dibaca).
          </p>
        </div>

        <DataTable
          columns={columns}
          rows={messages}
          loading={loading}
          emptyIcon={<Inbox size={40} />}
          emptyTitle="Belum ada pesan kontak masuk"
          emptyMessage="Formulir kontak di halaman /kontak belum menerima pesan apa pun."
        />
      </div>

      {/* Modal Detail Pesan */}
      <Modal
        isOpen={Boolean(selectedMessage)}
        onClose={() => setSelectedMessage(null)}
        title="Detail Pesan Kontak"
        subtitle={selectedMessage?.subjek}
        maxWidth="500px"
        footer={
          <Button variant="secondary" onClick={() => setSelectedMessage(null)}>
            Tutup
          </Button>
        }
      >
        {selectedMessage && (
          <div>
            <div
              style={{
                backgroundColor: '#F3F5F2',
                padding: '14px',
                borderRadius: '12px',
                marginBottom: '16px',
                fontSize: '0.875rem',
              }}
            >
              <div>
                <strong>Pengirim:</strong> {selectedMessage.nama}
              </div>
              <div>
                <strong>Email:</strong> {selectedMessage.email}
              </div>
              <div>
                <strong>No. Telp / WA:</strong> {selectedMessage.telepon}
              </div>
              <div>
                <strong>Tanggal:</strong>{' '}
                {formatDate(selectedMessage.tanggal_kirim || selectedMessage.created_at)}
              </div>
            </div>

            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: '700',
                color: '#76877A',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              Isi Pesan:
            </div>
            <p
              style={{
                fontSize: '0.95rem',
                lineHeight: 1.6,
                color: '#1e293b',
                whiteSpace: 'pre-wrap',
              }}
            >
              {selectedMessage.pesan}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
