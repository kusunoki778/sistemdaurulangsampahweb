import { useState, useEffect, useCallback } from 'react';
import { Search, RefreshCw, Users, UserX } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import DataTable from '../../components/admin/DataTable';
import Input from '../../components/common/Input';
import { formatDate } from '../../utils/helpers';
import { getAdminUsersApi } from '../../api/admin';
import AdminPageHeader from './AdminPageHeader';

/**
 * Pengguna terdaftar (read-only, support pencarian + filter role), /admin/pengguna
 */
export default function Pengguna({ showToast }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  // useCallback: identitas stabil mengikuti filter, supaya efek tidak
  // berulang tiap render (react-hooks/exhaustive-deps).
  const loadData = useCallback(() => {
    return getAdminUsersApi({ role: roleFilter, search })
      .then((data) => {
        setUsers(data);
        setLoading(false);
        return data;
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
        return [];
      });
  }, [roleFilter, search]);

  // Reload setiap kali filter role / kata kunci pencarian berubah
  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  const handleRefresh = () => {
    setLoading(true);
    loadData().then((data) => {
      if (showToast) showToast(`Berhasil memuat ${data.length} pengguna.`, 'success');
    });
  };

  // Kolom tabel baku: nama, email, role, tanggal daftar (read-only).
  const columns = [
    {
      key: 'name',
      label: 'Nama',
      minWidth: '220px',
      render: (u) => (
        <div>
          <div style={{ fontWeight: '700', color: '#17291A' }}>{u.name}</div>
          <div style={{ fontSize: '0.78rem', color: '#9AAB9D' }}>@{u.username || '-'}</div>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      render: (u) => <span style={{ color: '#76877A' }}>{u.email}</span>,
    },
    {
      key: 'role',
      label: 'Role',
      nowrap: true,
      render: (u) => (
        <Badge variant={u.role === 'admin' ? 'blue' : 'green'} size="sm">
          {u.role === 'admin' ? 'Admin' : 'Member'}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      label: 'Terdaftar',
      nowrap: true,
      render: (u) => (
        <span style={{ color: '#76877A', fontSize: '0.85rem' }}>{formatDate(u.created_at)}</span>
      ),
    },
  ];

  return (
    <div style={{ backgroundColor: '#F7FAF7', minHeight: '85vh', paddingBottom: '80px' }}>
      <AdminPageHeader
        badges={[{ text: 'Sistem', variant: 'blue' }]}
        title="Pengguna Terdaftar"
        subtitle="Daftar akun member dan admin Livora. Pencarian berdasarkan nama, username, atau email."
        actions={
          <Button variant="secondary" size="sm" onClick={handleRefresh} leftIcon={<RefreshCw size={14} />}>
            Segarkan
          </Button>
        }
      />

      <div className="container" style={{ marginTop: '28px' }}>
        {/* Filter: cari + role */}
        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '20px',
            alignItems: 'flex-end',
          }}
        >
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', flex: 1, minWidth: '260px' }}>
            <div style={{ flex: 1 }}>
              <Input
                label="Cari Pengguna"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Nama, username, atau email..."
                leftIcon={<Search size={16} />}
              />
            </div>
            <Button type="submit" variant="primary" style={{ marginBottom: '16px' }}>
              Cari
            </Button>
          </form>

          <div style={{ minWidth: '180px' }}>
            <Input
              label="Filter Role"
              type="select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              options={[
                { value: '', label: 'Semua Role' },
                { value: 'user', label: 'Member' },
                { value: 'admin', label: 'Admin' },
              ]}
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px',
            fontSize: '0.85rem',
            color: '#76877A',
          }}
        >
          <Users size={15} />
          <span>
            Menampilkan <strong>{users.length}</strong> pengguna
            {search && (
              <>
                {' '}
                untuk pencarian &quot;<strong>{search}</strong>&quot;
              </>
            )}
          </span>
        </div>

        <DataTable
          columns={columns}
          rows={users}
          loading={loading}
          emptyIcon={<UserX size={40} />}
          emptyTitle={
            search || roleFilter ? 'Tidak ada pengguna yang cocok' : 'Belum ada pengguna'
          }
          emptyMessage={
            search || roleFilter
              ? 'Coba ubah kata kunci pencarian atau filter role.'
              : 'Belum ada akun member yang terdaftar di Livora.'
          }
        />
      </div>
    </div>
  );
}
