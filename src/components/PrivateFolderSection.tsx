import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Lock,
  LockOpen,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { deleteMediaBlob, getMediaBlob, saveMediaBlob } from '../lib/mediaStore';
import {
  arrayBufferToBase64,
  base64ToArrayBuffer,
  createVaultMeta,
  DecryptedVaultItemMeta,
  decryptBytes,
  decryptString,
  encryptBytes,
  encryptString,
  EncryptedVaultItem,
  isAllowedImageMime,
  UnlockedVaultItem,
  unlockVaultWithPassword,
  VaultStoreRecord
} from '../lib/vaultCrypto';

const VAULT_STORAGE_KEY = 'journey_two_souls_private_vault_v1';
const BLOB_PREFIX = 'vault_blob_';

function loadVaultRecord(): VaultStoreRecord | null {
  try {
    const raw = window.localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VaultStoreRecord;
    if (!parsed || !parsed.meta || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveVaultRecord(record: VaultStoreRecord | null) {
  try {
    if (!record) {
      window.localStorage.removeItem(VAULT_STORAGE_KEY);
    } else {
      window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(record));
    }
  } catch {
    // Ignore quota errors
  }
}

interface ExportedEncryptedBundle {
  format: 'journey-two-souls-encrypted-vault';
  version: 1;
  meta: VaultStoreRecord['meta'];
  items: Array<{
    id: string;
    mimeType: string;
    addedAt: string;
    metaCipher: EncryptedVaultItem['metaCipher'];
    imageCipher: {
      iv: string;
      data: string; // Base64 encrypted bytes
    };
  }>;
}

interface PrivateFolderSectionProps {
  onNotify: (msg: string) => void;
}

export function PrivateFolderSection({ onNotify }: PrivateFolderSectionProps) {
  const [vault, setVault] = useState<VaultStoreRecord | null>(() => loadVaultRecord());
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);
  const [unlockedItems, setUnlockedItems] = useState<UnlockedVaultItem[]>([]);

  // Setup state
  const [setupName, setSetupName] = useState('Private Keepsake Folder');
  const [setupHint, setSetupHint] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [showSetupPwd, setShowSetupPwd] = useState(false);

  // Unlock state
  const [unlockPassword, setUnlockPassword] = useState('');
  const [showUnlockPwd, setShowUnlockPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add / Edit photo modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemTitle, setItemTitle] = useState('');
  const [itemDate, setItemDate] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPreviewUrl, setSelectedPreviewUrl] = useState<string | null>(null);

  // Fullscreen photo + description viewer
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  // Change password modal
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [newPwd, setNewPwd] = useState('');
  const [newPwdConfirm, setNewPwdConfirm] = useState('');
  const [newHint, setNewHint] = useState('');

  // Confirm reset
  const [confirmReset, setConfirmReset] = useState(false);

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const unlockedItemsRef = useRef<UnlockedVaultItem[]>([]);

  useEffect(() => {
    unlockedItemsRef.current = unlockedItems;
  }, [unlockedItems]);

  // Revoke object URLs safely on unmount
  useEffect(() => {
    return () => {
      for (const item of unlockedItemsRef.current) {
        URL.revokeObjectURL(item.objectUrl);
      }
    };
  }, []);

  // Auto-load bundled encrypted private-vault.json on live site when missing or newer
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('./private-vault.json', { cache: 'no-store' });
        if (!res.ok) return;
        const text = await res.text();
        if (!text.trim().startsWith('{')) return;
        const parsed = JSON.parse(text) as ExportedEncryptedBundle;
        if (
          !active ||
          !parsed ||
          parsed.format !== 'journey-two-souls-encrypted-vault' ||
          !parsed.meta ||
          !Array.isArray(parsed.items)
        ) {
          return;
        }
        const existingLocal = loadVaultRecord();
        if (
          existingLocal &&
          existingLocal.meta.updatedAt &&
          parsed.meta.updatedAt &&
          existingLocal.meta.updatedAt >= parsed.meta.updatedAt &&
          !(parsed.items.length > 0 && existingLocal.items.length === 0)
        ) {
          return;
        }
        const nextItems: EncryptedVaultItem[] = [];
        for (const entry of parsed.items) {
          if (!entry.id || !entry.metaCipher || !entry.imageCipher?.iv || !entry.imageCipher?.data) {
            continue;
          }
          const blobStorageKey = `${BLOB_PREFIX}${entry.id}`;
          await saveMediaBlob(
            blobStorageKey,
            new Blob([JSON.stringify(entry.imageCipher)], { type: 'application/json' })
          );
          nextItems.push({
            id: entry.id,
            mimeType: isAllowedImageMime(entry.mimeType) ? entry.mimeType : 'image/jpeg',
            addedAt: entry.addedAt || new Date().toISOString(),
            metaCipher: entry.metaCipher,
            blobStorageKey
          });
        }
        const nextRecord: VaultStoreRecord = {
          meta: parsed.meta,
          items: nextItems
        };
        if (active) {
          saveVaultRecord(nextRecord);
          setVault(nextRecord);
        }
      } catch {
        // No bundled private-vault.json present
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Clean up modal preview URL
  useEffect(() => {
    return () => {
      if (selectedPreviewUrl) URL.revokeObjectURL(selectedPreviewUrl);
    };
  }, [selectedPreviewUrl]);

  // Keyboard nav for viewer modal
  useEffect(() => {
    if (viewerIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewerIndex(null);
      if (e.key === 'ArrowRight' && unlockedItems.length > 1) {
        setViewerIndex((i) => (i === null ? null : (i + 1) % unlockedItems.length));
      }
      if (e.key === 'ArrowLeft' && unlockedItems.length > 1) {
        setViewerIndex((i) =>
          i === null ? null : (i - 1 + unlockedItems.length) % unlockedItems.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [viewerIndex, unlockedItems.length]);

  const revokeAllUnlocked = (items: UnlockedVaultItem[]) => {
    for (const it of items) URL.revokeObjectURL(it.objectUrl);
  };

  const lockFolder = () => {
    revokeAllUnlocked(unlockedItems);
    setUnlockedItems([]);
    setVaultKey(null);
    setUnlockPassword('');
    setViewerIndex(null);
    setShowAddModal(false);
    setShowPwdModal(false);
    setErrorMsg(null);
    onNotify('Private folder locked.');
  };

  const decryptAllItems = async (
    record: VaultStoreRecord,
    key: CryptoKey
  ): Promise<UnlockedVaultItem[]> => {
    const out: UnlockedVaultItem[] = [];
    for (const encItem of record.items) {
      try {
        const metaJson = await decryptString(key, encItem.metaCipher);
        const parsedMeta = JSON.parse(metaJson) as DecryptedVaultItemMeta;
        const storedBlob = await getMediaBlob(encItem.blobStorageKey);
        if (!storedBlob) continue;
        const rawText = await storedBlob.text();
        const storedPayload = JSON.parse(rawText) as { iv: string; data: string };
        const cipherBytes = base64ToArrayBuffer(storedPayload.data);
        const plainBytes = await decryptBytes(key, storedPayload.iv, cipherBytes);
        const imgBlob = new Blob([plainBytes], {
          type: isAllowedImageMime(encItem.mimeType) ? encItem.mimeType : 'image/jpeg'
        });
        const objectUrl = URL.createObjectURL(imgBlob);
        out.push({
          id: encItem.id,
          mimeType: encItem.mimeType,
          addedAt: encItem.addedAt,
          blobStorageKey: encItem.blobStorageKey,
          objectUrl,
          title: parsedMeta.title || 'Untitled memory',
          dateLabel: parsedMeta.dateLabel || '',
          description: parsedMeta.description || '',
          fileName: parsedMeta.fileName || 'photo'
        });
      } catch {
        // Skip unreadable entries gracefully
      }
    }
    return out;
  };

  const handleCreateVault = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (setupPassword.length < 6) {
      setErrorMsg('Please choose a password of at least 6 characters.');
      return;
    }
    if (setupPassword !== setupConfirm) {
      setErrorMsg('The two passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const { meta, key } = await createVaultMeta(setupPassword, setupName, setupHint);
      const nextRecord: VaultStoreRecord = { meta, items: [] };
      saveVaultRecord(nextRecord);
      setVault(nextRecord);
      setVaultKey(key);
      setUnlockedItems([]);
      setSetupPassword('');
      setSetupConfirm('');
      onNotify('Private folder created and unlocked.');
    } catch {
      setErrorMsg('Could not initialize encryption in this browser.');
    } finally {
      setBusy(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vault) return;
    setErrorMsg(null);
    if (!unlockPassword) {
      setErrorMsg('Please enter your password.');
      return;
    }
    setBusy(true);
    try {
      const key = await unlockVaultWithPassword(vault.meta, unlockPassword);
      if (!key) {
        setErrorMsg('Incorrect password. Please try again.');
        setBusy(false);
        return;
      }
      const decrypted = await decryptAllItems(vault, key);
      revokeAllUnlocked(unlockedItems);
      setUnlockedItems(decrypted);
      setVaultKey(key);
      setUnlockPassword('');
      onNotify('Private folder unlocked.');
    } catch {
      setErrorMsg('Could not unlock this folder right now.');
    } finally {
      setBusy(false);
    }
  };

  const openAddPhotoModal = () => {
    setEditingItemId(null);
    setItemTitle('');
    setItemDate('');
    setItemDescription('');
    setSelectedFile(null);
    if (selectedPreviewUrl) URL.revokeObjectURL(selectedPreviewUrl);
    setSelectedPreviewUrl(null);
    setErrorMsg(null);
    setShowAddModal(true);
  };

  const openEditPhotoModal = (item: UnlockedVaultItem) => {
    setEditingItemId(item.id);
    setItemTitle(item.title);
    setItemDate(item.dateLabel);
    setItemDescription(item.description);
    setSelectedFile(null);
    if (selectedPreviewUrl) URL.revokeObjectURL(selectedPreviewUrl);
    setSelectedPreviewUrl(null);
    setErrorMsg(null);
    setShowAddModal(true);
  };

  const handlePickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isAllowedImageMime(file.type)) {
      setErrorMsg('Please choose a JPG, PNG, WebP, GIF, or AVIF image.');
      e.target.value = '';
      return;
    }
    setErrorMsg(null);
    setSelectedFile(file);
    if (selectedPreviewUrl) URL.revokeObjectURL(selectedPreviewUrl);
    setSelectedPreviewUrl(URL.createObjectURL(file));
    if (!itemTitle.trim()) {
      setItemTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
    e.target.value = '';
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vault || !vaultKey) return;
    setErrorMsg(null);

    if (!editingItemId && !selectedFile) {
      setErrorMsg('Please choose a photo to add to this protected folder.');
      return;
    }
    if (!itemTitle.trim()) {
      setErrorMsg('Please add a short title for this photo.');
      return;
    }

    setBusy(true);
    try {
      const now = new Date().toISOString();
      const existing = editingItemId
        ? unlockedItems.find((i) => i.id === editingItemId)
        : undefined;

      const metaPlain: DecryptedVaultItemMeta = {
        title: itemTitle.trim(),
        dateLabel: itemDate.trim(),
        description: itemDescription.trim(),
        fileName: selectedFile ? selectedFile.name : existing?.fileName || 'photo'
      };

      const metaCipher = await encryptString(vaultKey, JSON.stringify(metaPlain));

      if (editingItemId && existing) {
        let nextMime = existing.mimeType;
        let nextObjectUrl = existing.objectUrl;

        if (selectedFile) {
          const buf = await selectedFile.arrayBuffer();
          const { iv, cipherBytes } = await encryptBytes(vaultKey, buf);
          const storedObj = JSON.stringify({
            iv,
            data: arrayBufferToBase64(cipherBytes)
          });
          await saveMediaBlob(
            existing.blobStorageKey,
            new Blob([storedObj], { type: 'application/json' })
          );
          URL.revokeObjectURL(existing.objectUrl);
          nextMime = selectedFile.type;
          nextObjectUrl = URL.createObjectURL(new Blob([buf], { type: selectedFile.type }));
        }

        const updatedRecord: VaultStoreRecord = {
          meta: { ...vault.meta, updatedAt: now },
          items: vault.items.map((it) =>
            it.id === editingItemId ? { ...it, mimeType: nextMime, metaCipher } : it
          )
        };
        saveVaultRecord(updatedRecord);
        setVault(updatedRecord);
        setUnlockedItems((prev) =>
          prev.map((it) =>
            it.id === editingItemId
              ? { ...it, ...metaPlain, mimeType: nextMime, objectUrl: nextObjectUrl }
              : it
          )
        );
        onNotify('Protected photo updated.');
      } else if (selectedFile) {
        const id = `vp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const blobStorageKey = `${BLOB_PREFIX}${id}`;
        const buf = await selectedFile.arrayBuffer();
        const { iv, cipherBytes } = await encryptBytes(vaultKey, buf);
        const storedObj = JSON.stringify({
          iv,
          data: arrayBufferToBase64(cipherBytes)
        });
        await saveMediaBlob(
          blobStorageKey,
          new Blob([storedObj], { type: 'application/json' })
        );

        const encEntry: EncryptedVaultItem = {
          id,
          mimeType: selectedFile.type,
          addedAt: now,
          metaCipher,
          blobStorageKey
        };

        const updatedRecord: VaultStoreRecord = {
          meta: { ...vault.meta, updatedAt: now },
          items: [...vault.items, encEntry]
        };
        saveVaultRecord(updatedRecord);
        setVault(updatedRecord);

        const objectUrl = URL.createObjectURL(
          new Blob([buf], { type: selectedFile.type })
        );
        setUnlockedItems((prev) => [
          ...prev,
          {
            id,
            mimeType: selectedFile.type,
            addedAt: now,
            blobStorageKey,
            objectUrl,
            ...metaPlain
          }
        ]);
        onNotify('Photo encrypted and saved inside folder.');
      }

      setShowAddModal(false);
    } catch {
      setErrorMsg('Could not encrypt and save this photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteItem = async (item: UnlockedVaultItem) => {
    if (!vault) return;
    try {
      await deleteMediaBlob(item.blobStorageKey);
    } catch {
      // Ignore deletion errors
    }
    URL.revokeObjectURL(item.objectUrl);
    const updatedRecord: VaultStoreRecord = {
      meta: { ...vault.meta, updatedAt: new Date().toISOString() },
      items: vault.items.filter((i) => i.id !== item.id)
    };
    saveVaultRecord(updatedRecord);
    setVault(updatedRecord);
    setUnlockedItems((prev) => prev.filter((i) => i.id !== item.id));
    setViewerIndex(null);
    onNotify('Photo removed from private folder.');
  };

  const handleExportEncrypted = async () => {
    if (!vault) return;
    setBusy(true);
    try {
      const exportedItems: ExportedEncryptedBundle['items'] = [];
      for (const it of vault.items) {
        const blob = await getMediaBlob(it.blobStorageKey);
        if (!blob) continue;
        const parsed = JSON.parse(await blob.text()) as { iv: string; data: string };
        exportedItems.push({
          id: it.id,
          mimeType: it.mimeType,
          addedAt: it.addedAt,
          metaCipher: it.metaCipher,
          imageCipher: parsed
        });
      }
      const bundle: ExportedEncryptedBundle = {
        format: 'journey-two-souls-encrypted-vault',
        version: 1,
        meta: vault.meta,
        items: exportedItems
      };
      const fileBlob = new Blob([JSON.stringify(bundle)], { type: 'application/json' });
      const url = URL.createObjectURL(fileBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'private-vault.json';
      a.click();
      URL.revokeObjectURL(url);
      onNotify('Encrypted folder backup downloaded.');
    } catch {
      onNotify('Could not export encrypted folder.');
    } finally {
      setBusy(false);
    }
  };

  const handleImportEncrypted = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const parsed = JSON.parse(await file.text()) as ExportedEncryptedBundle;
      if (
        !parsed ||
        parsed.format !== 'journey-two-souls-encrypted-vault' ||
        !parsed.meta ||
        !Array.isArray(parsed.items)
      ) {
        setErrorMsg('That file is not a valid encrypted folder backup.');
        setBusy(false);
        return;
      }

      const nextItems: EncryptedVaultItem[] = [];
      for (const entry of parsed.items) {
        if (!entry.id || !entry.metaCipher || !entry.imageCipher?.iv || !entry.imageCipher?.data) {
          continue;
        }
        const blobStorageKey = `${BLOB_PREFIX}${entry.id}`;
        await saveMediaBlob(
          blobStorageKey,
          new Blob([JSON.stringify(entry.imageCipher)], { type: 'application/json' })
        );
        nextItems.push({
          id: entry.id,
          mimeType: isAllowedImageMime(entry.mimeType) ? entry.mimeType : 'image/jpeg',
          addedAt: entry.addedAt || new Date().toISOString(),
          metaCipher: entry.metaCipher,
          blobStorageKey
        });
      }

      const nextRecord: VaultStoreRecord = {
        meta: parsed.meta,
        items: nextItems
      };
      revokeAllUnlocked(unlockedItems);
      setUnlockedItems([]);
      setVaultKey(null);
      saveVaultRecord(nextRecord);
      setVault(nextRecord);
      onNotify('Encrypted folder imported — enter its password to unlock.');
    } catch {
      setErrorMsg('Could not read that encrypted backup file.');
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vault || !vaultKey) return;
    setErrorMsg(null);
    if (newPwd.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }
    if (newPwd !== newPwdConfirm) {
      setErrorMsg('New passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const { meta: newMeta, key: newKey } = await createVaultMeta(
        newPwd,
        vault.meta.folderName,
        newHint
      );

      const reEncryptedItems: EncryptedVaultItem[] = [];
      for (const item of unlockedItems) {
        const metaPlain: DecryptedVaultItemMeta = {
          title: item.title,
          dateLabel: item.dateLabel,
          description: item.description,
          fileName: item.fileName
        };
        const metaCipher = await encryptString(newKey, JSON.stringify(metaPlain));
        const res = await fetch(item.objectUrl);
        const buf = await res.arrayBuffer();
        const { iv, cipherBytes } = await encryptBytes(newKey, buf);
        await saveMediaBlob(
          item.blobStorageKey,
          new Blob([JSON.stringify({ iv, data: arrayBufferToBase64(cipherBytes) })], {
            type: 'application/json'
          })
        );
        reEncryptedItems.push({
          id: item.id,
          mimeType: item.mimeType,
          addedAt: item.addedAt,
          metaCipher,
          blobStorageKey: item.blobStorageKey
        });
      }

      const updatedRecord: VaultStoreRecord = {
        meta: newMeta,
        items: reEncryptedItems
      };
      saveVaultRecord(updatedRecord);
      setVault(updatedRecord);
      setVaultKey(newKey);
      setNewPwd('');
      setNewPwdConfirm('');
      setShowPwdModal(false);
      onNotify('Folder password updated and all photos re-encrypted.');
    } catch {
      setErrorMsg('Could not change the folder password.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetVault = async () => {
    if (vault) {
      for (const it of vault.items) {
        try {
          await deleteMediaBlob(it.blobStorageKey);
        } catch {
          // Ignore
        }
      }
    }
    revokeAllUnlocked(unlockedItems);
    setUnlockedItems([]);
    setVaultKey(null);
    setVault(null);
    saveVaultRecord(null);
    setConfirmReset(false);
    onNotify('Private folder removed.');
  };

  const isUnlocked = Boolean(vault && vaultKey);
  const currentViewerItem = viewerIndex !== null ? unlockedItems[viewerIndex] : null;

  return (
    <section
      id="private-folder"
      className="bg-[#F4ECE4] py-24 sm:py-28 px-6 border-t border-[#E5D8CE] paper-grain"
    >
      <input
        ref={importInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={handleImportEncrypted}
      />

      <div className="mx-auto max-w-5xl">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-hand text-2xl text-[#A66A72]">Locked keepsake</p>
          <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-[#2E2320]">
            {vault ? vault.meta.folderName : 'Private Keepsake Folder'}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#66554F]">
            A password-protected space for special photos and the personal words you want to share alongside each picture. Everything inside stays encrypted until the password is entered.
          </p>
        </div>

        {/* STATE 1: No vault yet — Setup card */}
        {!vault && (
          <div className="mx-auto mt-12 max-w-lg rounded-[26px] border border-[#DFD0C5] bg-[#FDFBF8] p-7 sm:p-9 shadow-[0_14px_38px_rgba(46,35,32,0.06)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F3E4E6] text-[#A66A72]">
              <Lock className="h-5 w-5" />
            </div>

            <h3 className="mt-4 text-center font-serif text-2xl font-medium text-[#2E2320]">
              Set up your protected folder
            </h3>
            <p className="mt-1.5 text-center text-xs leading-relaxed text-[#7A6760]">
              Your password is never stored anywhere. Photos and descriptions are locked inside your browser using it.
            </p>

            <form onSubmit={handleCreateVault} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                  Folder Name
                </label>
                <input
                  type="text"
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                  className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2.5 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                  Create Password (minimum 6 characters)
                </label>
                <div className="relative">
                  <input
                    type={showSetupPwd ? 'text' : 'password'}
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    placeholder="Choose a password only you and Anna know"
                    className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] py-2.5 pl-3.5 pr-10 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSetupPwd((v) => !v)}
                    aria-label={showSetupPwd ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#84726B] hover:text-[#2E2320]"
                  >
                    {showSetupPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                  Confirm Password
                </label>
                <input
                  type={showSetupPwd ? 'text' : 'password'}
                  value={setupConfirm}
                  onChange={(e) => setSetupConfirm(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2.5 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                  Optional Password Hint (do not write the password itself)
                </label>
                <input
                  type="text"
                  value={setupHint}
                  onChange={(e) => setSetupHint(e.target.value)}
                  placeholder="e.g., A date only we remember"
                  className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2.5 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p className="text-xs text-[#9E3A47]">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-[#A66A72] px-6 py-3 text-sm font-medium text-[#FDFBF8] hover:bg-[#875058] disabled:opacity-60 transition-colors"
              >
                {busy ? 'Creating...' : 'Create Protected Folder'}
              </button>
            </form>

            <div className="mt-5 border-t border-[#EFE5DC] pt-4 text-center">
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66554F] hover:text-[#A66A72] transition-colors"
              >
                <Upload className="h-3.5 w-3.5" />
                Already have an encrypted folder backup? Import it
              </button>
            </div>
          </div>
        )}

        {/* STATE 2: Vault exists but is locked */}
        {vault && !isUnlocked && (
          <div className="mx-auto mt-12 max-w-md rounded-[26px] border border-[#DFD0C5] bg-[#FDFBF8] p-8 text-center shadow-[0_14px_38px_rgba(46,35,32,0.06)]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ECE7F1] text-[#6D5B7B]">
              <Lock className="h-6 w-6" />
            </div>

            <h3 className="mt-4 font-serif text-2xl font-medium text-[#2E2320]">
              This folder is sealed
            </h3>
            <p className="mt-1.5 text-xs text-[#7A6760] tabular-nums">
              {vault.items.length === 0
                ? 'Empty protected folder'
                : `${vault.items.length} protected ${vault.items.length === 1 ? 'photo' : 'photos'} waiting inside`}
            </p>
            {vault.meta.hint && (
              <p className="mt-2 text-xs italic text-[#875058]">
                Hint: {vault.meta.hint}
              </p>
            )}

            <form onSubmit={handleUnlock} className="mt-6 space-y-3.5">
              <div className="relative">
                <input
                  type={showUnlockPwd ? 'text' : 'password'}
                  value={unlockPassword}
                  onChange={(e) => setUnlockPassword(e.target.value)}
                  placeholder="Enter folder password"
                  className="w-full rounded-full border border-[#DECFC4] bg-[#FBF7F2] py-3 pl-5 pr-11 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowUnlockPwd((v) => !v)}
                  aria-label={showUnlockPwd ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#84726B] hover:text-[#2E2320]"
                >
                  {showUnlockPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {errorMsg && <p className="text-xs text-[#9E3A47]">{errorMsg}</p>}

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#2E2320] px-6 py-3 text-sm font-medium text-[#FDFBF8] hover:bg-[#4A3833] disabled:opacity-60 transition-colors"
              >
                <LockOpen className="h-4 w-4" />
                {busy ? 'Unlocking...' : 'Unlock Folder'}
              </button>
            </form>

            <div className="mt-5 flex items-center justify-center gap-4 border-t border-[#EFE5DC] pt-4 text-xs text-[#84726B]">
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="hover:text-[#A66A72] transition-colors"
              >
                Import encrypted file
              </button>
              <span aria-hidden="true">·</span>
              {confirmReset ? (
                <button
                  type="button"
                  onClick={handleResetVault}
                  className="font-medium text-[#9E3A47]"
                >
                  Confirm delete folder
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="hover:text-[#9E3A47] transition-colors"
                >
                  Reset folder
                </button>
              )}
            </div>
          </div>
        )}

        {/* STATE 3: Vault is unlocked */}
        {vault && isUnlocked && (
          <div className="mt-10">
            {/* Clean action bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFD2C7] bg-[#FDFBF8] px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs text-[#5B4B45]">
                <ShieldCheck className="h-4 w-4 text-[#A66A72]" />
                <span className="tabular-nums">
                  Unlocked · {unlockedItems.length} {unlockedItems.length === 1 ? 'photo' : 'photos'} encrypted in browser
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={openAddPhotoModal}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#A66A72] px-4 py-2 text-xs font-medium text-[#FDFBF8] hover:bg-[#875058] transition-colors whitespace-nowrap"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Add Photo & Note
                </button>

                <button
                  type="button"
                  onClick={handleExportEncrypted}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9C7BC] px-3.5 py-2 text-xs font-medium text-[#2E2320] hover:border-[#A66A72] hover:text-[#A66A72] transition-colors whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Locked File
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNewHint(vault.meta.hint);
                    setErrorMsg(null);
                    setShowPwdModal(true);
                  }}
                  aria-label="Change folder password"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9C7BC] px-3.5 py-2 text-xs font-medium text-[#2E2320] hover:border-[#A66A72] hover:text-[#A66A72] transition-colors whitespace-nowrap"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Password
                </button>

                <button
                  type="button"
                  onClick={lockFolder}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#2E2320] bg-[#2E2320] px-4 py-2 text-xs font-medium text-[#FDFBF8] hover:bg-[#493733] transition-colors whitespace-nowrap"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Lock Folder
                </button>
              </div>
            </div>

            {unlockedItems.length === 0 ? (
              <div className="mt-8 rounded-[24px] border border-dashed border-[#D9C7BC] bg-[#FDFBF8]/80 px-6 py-16 text-center">
                <p className="font-serif text-2xl italic text-[#5B4B45]">
                  Your protected folder is ready.
                </p>
                <p className="mt-2 mx-auto max-w-md text-sm text-[#7A6760] leading-relaxed">
                  Add photos along with whatever you want to say about each picture. Every photo and description stays encrypted until you unlock the folder.
                </p>
                <button
                  type="button"
                  onClick={openAddPhotoModal}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#A66A72] px-6 py-2.5 text-sm font-medium text-[#FDFBF8] hover:bg-[#875058] transition-colors"
                >
                  <ImagePlus className="h-4 w-4" />
                  Add first photo & description
                </button>
              </div>
            ) : (
              <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {unlockedItems.map((item, idx) => (
                  <article
                    key={item.id}
                    onClick={() => setViewerIndex(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setViewerIndex(idx);
                      }
                    }}
                    className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#E6D9CE] bg-[#FDFBF8] p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-[#D4B8BC] hover:shadow-[0_14px_34px_rgba(46,35,32,0.08)] cursor-pointer"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#EFE6DE]">
                      <img
                        src={item.objectUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-3.5 flex flex-1 flex-col px-1">
                      {item.dateLabel && (
                        <p className="text-[11px] text-[#84726B] tabular-nums">{item.dateLabel}</p>
                      )}
                      <h3 className="mt-0.5 font-serif text-[22px] font-medium leading-snug text-[#2E2320] group-hover:text-[#875058] transition-colors">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-2 line-clamp-3 text-[13.5px] leading-[1.68] text-[#66554F]">
                          {item.description}
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                        <span className="text-[#8D786E] group-hover:text-[#A66A72] transition-colors">
                          Open photo & note
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditPhotoModal(item);
                          }}
                          className="inline-flex items-center gap-1 text-[#66554F] hover:text-[#A66A72]"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <p className="mt-8 text-center text-xs text-[#7E6B64]">
              When you finish adding photos here, click <strong>Export Locked File</strong> to save an encrypted backup you can safely keep or include when deploying to GitHub / Vercel.
            </p>
          </div>
        )}
      </div>

      {/* Add / Edit Photo Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingItemId ? 'Edit protected photo' : 'Add protected photo'}
          className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-[#2E2320]/55 backdrop-blur-[3px] p-0 sm:p-6"
          onClick={() => {
            setShowAddModal(false);
            setErrorMsg(null);
          }}
        >
          <form
            onSubmit={handleSaveItem}
            onClick={(e) => e.stopPropagation()}
            className="my-0 sm:my-auto w-full max-w-xl sm:rounded-[26px] border border-[#E5D8CE] bg-[#FDFBF8] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[#EAE0D8] px-6 py-4">
              <h3 className="font-serif text-2xl font-medium text-[#2E2320]">
                {editingItemId ? 'Edit Photo & Description' : 'Add Photo & Description'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  setErrorMsg(null);
                }}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#66554F] hover:bg-[#F3E4E6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-6 py-5 max-h-[75vh] overflow-y-auto">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handlePickFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D6C3B6] bg-[#FBF7F2] px-4 py-6 text-center hover:border-[#A66A72] transition-colors"
                >
                  {selectedPreviewUrl ? (
                    <img
                      src={selectedPreviewUrl}
                      alt="Selected preview"
                      className="max-h-44 rounded-lg object-contain"
                    />
                  ) : (
                    <>
                      <ImagePlus className="h-6 w-6 text-[#A66A72]" />
                      <span className="text-xs font-medium text-[#2E2320]">
                        {editingItemId ? 'Choose a replacement photo (optional)' : 'Choose a photo to encrypt and add'}
                      </span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5B4B45] mb-1">Title</label>
                  <input
                    type="text"
                    value={itemTitle}
                    onChange={(e) => setItemTitle(e.target.value)}
                    placeholder="e.g., That quiet evening"
                    className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5B4B45] mb-1">Date (optional)</label>
                  <input
                    type="text"
                    value={itemDate}
                    onChange={(e) => setItemDate(e.target.value)}
                    placeholder="e.g., April 2021"
                    className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                  Photo Description (the matter you want to tell about this photo)
                </label>
                <textarea
                  rows={6}
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  placeholder="Write what happened, why this picture matters to you, and anything you want Anna to know when viewing it..."
                  className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2.5 text-sm leading-relaxed text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                />
              </div>

              {errorMsg && <p className="text-xs text-[#9E3A47]">{errorMsg}</p>}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#EAE0D8] bg-[#FBF7F2] px-6 py-4">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-full border border-[#DECFC4] px-5 py-2 text-xs font-medium text-[#66554F] hover:text-[#2E2320]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[#A66A72] px-6 py-2 text-xs font-medium text-[#FDFBF8] hover:bg-[#875058] disabled:opacity-60"
              >
                {busy ? 'Encrypting...' : editingItemId ? 'Save Changes' : 'Encrypt & Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Fullscreen Photo + Description Viewer */}
      {currentViewerItem && viewerIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentViewerItem.title}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1F1715]/92 p-4 sm:p-8 backdrop-blur-sm"
          onClick={() => setViewerIndex(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-5xl max-h-[90vh] flex-col lg:flex-row overflow-hidden rounded-[24px] bg-[#FDFBF8] text-[#2E2320] shadow-2xl"
          >
            <div className="relative flex flex-1 items-center justify-center bg-[#1F1715] p-3 min-h-[260px] lg:min-h-[460px]">
              <img
                src={currentViewerItem.objectUrl}
                alt={currentViewerItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[55vh] lg:max-h-[82vh] w-auto object-contain rounded-lg"
              />
              {unlockedItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setViewerIndex((viewerIndex - 1 + unlockedItems.length) % unlockedItems.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setViewerIndex((viewerIndex + 1) % unlockedItems.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex w-full lg:w-[360px] shrink-0 flex-col justify-between p-6 overflow-y-auto max-h-[38vh] lg:max-h-[90vh]">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#84726B] tabular-nums">
                      {viewerIndex + 1} of {unlockedItems.length}
                      {currentViewerItem.dateLabel ? ` · ${currentViewerItem.dateLabel}` : ''}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#2E2320]">
                      {currentViewerItem.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewerIndex(null)}
                    aria-label="Close viewer"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#66554F] hover:bg-[#F3E4E6]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="my-4 h-px w-12 bg-[#DECFC4]" />

                {currentViewerItem.description ? (
                  <p className="text-[14.5px] leading-[1.82] text-[#4E3F39] whitespace-pre-line">
                    {currentViewerItem.description}
                  </p>
                ) : (
                  <p className="text-sm italic text-[#8D786E]">
                    No description added yet.
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#EAE0D8] pt-4 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setViewerIndex(null);
                    openEditPhotoModal(currentViewerItem);
                  }}
                  className="inline-flex items-center gap-1.5 font-medium text-[#A66A72] hover:text-[#875058]"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit photo & note
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteItem(currentViewerItem)}
                  className="inline-flex items-center gap-1 text-[#8D786E] hover:text-[#9E3A47]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPwdModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Change folder password"
          className="fixed inset-0 z-[65] flex items-center justify-center bg-[#2E2320]/55 backdrop-blur-[3px] p-4"
          onClick={() => setShowPwdModal(false)}
        >
          <form
            onSubmit={handleChangePassword}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[24px] border border-[#E5D8CE] bg-[#FDFBF8] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-medium text-[#2E2320]">Change Password</h3>
              <button
                type="button"
                onClick={() => setShowPwdModal(false)}
                className="text-[#66554F] hover:text-[#2E2320]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5B4B45] mb-1">New Password</label>
              <input
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={newPwdConfirm}
                onChange={(e) => setNewPwdConfirm(e.target.value)}
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                Hint (optional)
              </label>
              <input
                type="text"
                value={newHint}
                onChange={(e) => setNewHint(e.target.value)}
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320]"
              />
            </div>
            {errorMsg && <p className="text-xs text-[#9E3A47]">{errorMsg}</p>}
            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowPwdModal(false);
                  setConfirmReset(true);
                  lockFolder();
                }}
                className="inline-flex items-center gap-1 text-xs text-[#8D786E] hover:text-[#9E3A47]"
              >
                <RotateCcw className="h-3 w-3" /> Reset folder
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowPwdModal(false)}
                  className="rounded-full border border-[#DECFC4] px-4 py-2 text-xs text-[#66554F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-full bg-[#A66A72] px-5 py-2 text-xs font-medium text-[#FDFBF8] hover:bg-[#875058]"
                >
                  {busy ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
