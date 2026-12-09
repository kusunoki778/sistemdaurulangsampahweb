import { useState, useEffect } from 'react';
import { RefreshCw, Save, Coins, ArrowLeftRight } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import DataTable from '../../components/admin/DataTable';
import { getAdminJenisApi, getAdminKategoriApi, updateJenisApi } from '../../api/admin';
import AdminPageHeader from './AdminPageHeader';

/**
 * Master Data: Nilai Tukar Koin, /admin/master/nilai-tukar
 *
 * Tampilan ringkas untuk mengubah `poin_per_satuan` tiap jenis sampah
 * (berapa koin per kg/liter/pcs). Data & endpoint sama dengan
 * Master Jenis Sampah, halaman ini hanya fokus ke nilai tukarnya saja,
 * sesuai pemisahan menu pada desain CMS.
 */
export default function NilaiTukarKoin({ showToast, showSuccess }) {
  const [items, setItems] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  const loadData = () =>
    Promise.all([getAdminJenisApi(), getAdminKategoriApi()])
      .then(([jenis, kategori]) => {
        setItems(jenis);
        setKategoriList(kategori);
        setDrafts({});
        setLoading(false);
        return jenis;
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
        return [];
      });

  useEffect(() => {
    loadData();
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    loadData().then((data) => {
      if (showToast) showToast(`Berhasil memuat ${data.length} jenis sampah.`, 'success');
    });
  };

  const handleDraftChange = (id, value) => setDrafts((prev) => ({ ...prev, [id]: value }));

  const isDirty = (item) => {
    const draft = drafts[item.id];
    return draft !== undefined && Number(draft) !== Number(item.poin_per_satuan);
  };

  const handleSave = async (item) => {
    const nilai = Number(drafts[item.id]);
    if (!Number.isFinite(nilai) || nilai < 0) {
      if (showToast) showToast('Nilai tukar harus berupa angka nol atau lebih.', 'error');
      return;
    }
    setSavingId(item.id);
    try {
      // Payload lengkap: field lain dikirim apa adanya (endpoint PUT jenis-sampah).
      await updateJenisApi(item.id, {
        kategori_id: item.kategori_id,
        nama_jenis: item.nama_jenis,
        satuan: item.satuan,
        poin_per_satuan: nilai,
        deskripsi: item.deskripsi || '',
      });
      if (showSuccess) {
        showSuccess('Berhasil Diperbarui', `Nilai tukar "${item.nama_jenis}" tersimpan.`);
      }
      loadData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyimpan nilai tukar', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const kategoriName = (id) => kategoriList.find((k) => k.id === id)?.nama_kategori || '-';

  const columns = [
    {
      key: 'no',
      label: 'No',
      width: '56px',
      render: (item) => {
        const index = items.findIndex((i) => i.id === item.id);
        return (
          <span style={{ color: '#9AAB9D', fontSize: '0.85rem' }}>
            {String(index + 1).padStart(2, '0')}
          </span>
        );
      },
    },
    {
      key: 'nama_jenis',
      label: 'Jenis Sampah',
      minWidth: '180px',
      render: (item) => (
        <span style={{ fontWeight: 700, color: '#17291A' }}>{item.nama_jenis}</span>
      ),
    },
    {
      key: 'kategori',
      label: 'Kategori',
      minWidth: '150px',
      render: (item) => (
        <Badge variant="green" size="sm">
          {kategoriName(item.kategori_id)}
        </Badge>
      ),
    },
    {
      key: 'satuan',
      label: 'Satuan',
      width: '110px',
      render: (item) => (
        <span style={{ color: '#3C4A3E', fontSize: '0.88rem' }}>per {item.satuan}</span>
      ),
    },
    {
      key: 'poin_per_satuan',
      label: 'Nilai Tukar (koin)',
      width: '230px',
      align: 'right',
      numeric: true,
      render: (item) => {
        const draftValue = drafts[item.id] ?? String(item.poin_per_satuan);
        const dirty = isDirty(item);
        return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={draftValue}
              onChange={(e) => handleDraftChange(item.id, e.target.value)}
              style={{
                width: '110px',
                padding: '8px 10px',
                borderRadius: '8px',
                border: `1.5px solid ${dirty ? '#2E7D32' : '#C2CEC5'}`,
                fontSize: '0.9rem',
                fontWeight: 700,
                color: '#17291A',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
            <span style={{ fontSize: '0.78rem', color: '#76877A', whiteSpace: 'nowrap' }}>
              koin/{item.satuan}
            </span>
          </div>
        );
      },
    },
    {
      key: 'aksi',
      label: 'Aksi',
      width: '120px',
      align: 'right',
      render: (item) => {
        const dirty = isDirty(item);
        return (
          <Button
            variant={dirty ? 'primary' : 'outline'}
            size="sm"
            disabled={!dirty}
            loading={savingId === item.id}
            onClick={() => handleSave(item)}
            leftIcon={savingId === item.id ? undefined : <Save size={14} />}
          >
            Simpan
          </Button>
        );
      },
    },
  ];

  return (
    <div style={{ backgroundColor: '#F7FAF7', minHeight: '85vh', paddingBottom: '80px' }}>
      <AdminPageHeader
        badges={[{ text: 'Master Data', variant: 'green' }]}
        title="Nilai Tukar Koin"
        subtitle="Berapa koin yang diterima member per satuan (kg/liter/pcs) pada tiap jenis sampah. Ubah angkanya, lalu klik Simpan di barisnya."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            leftIcon={<RefreshCw size={14} />}
          >
            Segarkan
          </Button>
        }
      />

      <div className="container" style={{ marginTop: '24px' }}>
        <DataTable
          columns={columns}
          rows={items}
          loading={loading}
          maxHeight="560px"
          emptyIcon={<ArrowLeftRight size={40} />}
          emptyTitle="Belum ada nilai tukar koin"
          emptyMessage="Belum ada jenis sampah yang bisa diberi nilai tukar. Tambahkan lewat menu Jenis Sampah."
        />

        <p
          style={{
            marginTop: '14px',
            fontSize: '0.8rem',
            color: '#76877A',
            lineHeight: 1.6,
            display: 'flex',
            alignItems: 'flex-start',
            gap: '6px',
          }}
        >
          <span style={{ marginTop: '1px', color: '#2E7D32', flexShrink: 0 }}>
            <Coins size={14} />
          </span>
          Nilai tukar dipakai pada perhitungan koin untuk setoran baru. Riwayat setoran
          yang sudah tercatat tidak berubah nilainya.
        </p>
      </div>
    </div>
  );
}
