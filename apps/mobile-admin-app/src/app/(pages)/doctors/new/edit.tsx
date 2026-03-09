/**
 * Admin App - Create New Doctor Screen
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { doctorsService } from '../../../../services/api/doctors';
import { hospitalsService } from '../../../../services/api/hospitals';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', error: '#ef4444', warning: '#f59e0b',
};

export default function CreateDoctorScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    hospitalId: '',
    specialization: '',
    subSpecialty: '',
    medicalDegree: '',
    university: '',
    graduationYear: '',
    licenseNumber: '',
    yearsExperience: '',
    title: '',
    bio: '',
    consultationFee: '',
    maxCasesPerMonth: '',
    isFeatured: false,
    password: '',
  });
  const [hospitalSearch, setHospitalSearch] = useState('');
  const [showHospitalPicker, setShowHospitalPicker] = useState(false);
  const [selectedHospitalName, setSelectedHospitalName] = useState('');

  const { data: hospitalsData } = useQuery({
    queryKey: ['admin-hospitals-picker', hospitalSearch],
    queryFn: () => hospitalsService.getAll({ search: hospitalSearch, limit: 20 }),
  });

  const createMutation = useMutation({
    mutationFn: () => doctorsService.create({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined,
      hospitalId: form.hospitalId,
      specialization: form.specialization.trim(),
      subSpecialty: form.subSpecialty.trim() || undefined,
      medicalDegree: form.medicalDegree.trim(),
      university: form.university.trim() || undefined,
      graduationYear: form.graduationYear ? parseInt(form.graduationYear) : undefined,
      licenseNumber: form.licenseNumber.trim() || undefined,
      yearsExperience: form.yearsExperience ? parseInt(form.yearsExperience) : undefined,
      title: form.title.trim() || undefined,
      bio: form.bio.trim() || undefined,
      consultationFee: form.consultationFee ? parseFloat(form.consultationFee) : undefined,
      maxCasesPerMonth: form.maxCasesPerMonth ? parseInt(form.maxCasesPerMonth) : undefined,
      isFeatured: form.isFeatured,
      password: form.password.trim() || undefined,
    }),
    onSuccess: (doctor) => {
      queryClient.invalidateQueries({ queryKey: ['admin-doctors'] });
      Alert.alert('Doctor Created', `${doctor.firstName} ${doctor.lastName} has been added.`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to create doctor');
    },
  });

  const handleSubmit = () => {
    if (!form.firstName.trim()) return Alert.alert('Validation', 'First name is required');
    if (!form.lastName.trim()) return Alert.alert('Validation', 'Last name is required');
    if (!form.hospitalId) return Alert.alert('Validation', 'Please select a hospital');
    if (!form.specialization.trim()) return Alert.alert('Validation', 'Specialization is required');
    if (!form.medicalDegree.trim()) return Alert.alert('Validation', 'Medical degree is required');
    createMutation.mutate();
  };

  const hospitals = hospitalsData?.hospitals || [];

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>

      {/* Section: Personal Info */}
      <View style={s.sectionHeader}>
        <Ionicons name="person-outline" size={16} color={C.primary} />
        <Text style={s.sectionTitle}>Personal Information</Text>
      </View>

      <View style={s.row}>
        <View style={[s.section, { flex: 1 }]}>
          <Text style={s.label}>First Name *</Text>
          <TextInput style={s.input} value={form.firstName}
            onChangeText={v => setForm({ ...form, firstName: v })}
            placeholder="John" placeholderTextColor={C.text3} />
        </View>
        <View style={[s.section, { flex: 1 }]}>
          <Text style={s.label}>Last Name *</Text>
          <TextInput style={s.input} value={form.lastName}
            onChangeText={v => setForm({ ...form, lastName: v })}
            placeholder="Smith" placeholderTextColor={C.text3} />
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.label}>Title</Text>
        <TextInput style={s.input} value={form.title}
          onChangeText={v => setForm({ ...form, title: v })}
          placeholder="Dr., Prof., Assoc. Prof." placeholderTextColor={C.text3} />
      </View>

      <View style={s.section}>
        <Text style={s.label}>Email</Text>
        <TextInput style={s.input} value={form.email}
          onChangeText={v => setForm({ ...form, email: v })}
          placeholder="doctor@hospital.com" placeholderTextColor={C.text3}
          keyboardType="email-address" autoCapitalize="none" />
      </View>

      <View style={s.section}>
        <Text style={s.label}>Phone</Text>
        <TextInput style={s.input} value={form.phone}
          onChangeText={v => setForm({ ...form, phone: v })}
          placeholder="+91 98765 43210" placeholderTextColor={C.text3}
          keyboardType="phone-pad" />
      </View>

      {/* Section: Hospital */}
      <View style={s.sectionHeader}>
        <Ionicons name="business-outline" size={16} color={C.primary} />
        <Text style={s.sectionTitle}>Hospital Assignment</Text>
      </View>

      <View style={s.section}>
        <Text style={s.label}>Hospital *</Text>
        <TouchableOpacity
          style={[s.input, s.pickerBtn]}
          onPress={() => setShowHospitalPicker(v => !v)}
        >
          <Text style={selectedHospitalName ? s.pickerVal : s.pickerPlaceholder}>
            {selectedHospitalName || 'Select a hospital...'}
          </Text>
          <Ionicons name={showHospitalPicker ? 'chevron-up' : 'chevron-down'} size={16} color={C.text3} />
        </TouchableOpacity>

        {showHospitalPicker && (
          <View style={s.dropdown}>
            <TextInput
              style={s.dropdownSearch}
              placeholder="Search hospitals..."
              placeholderTextColor={C.text3}
              value={hospitalSearch}
              onChangeText={setHospitalSearch}
            />
            {hospitals.map(h => (
              <TouchableOpacity
                key={h.id}
                style={s.dropdownItem}
                onPress={() => {
                  setForm({ ...form, hospitalId: h.id });
                  setSelectedHospitalName(h.name);
                  setShowHospitalPicker(false);
                  setHospitalSearch('');
                }}
              >
                <Text style={s.dropdownItemText}>{h.name}</Text>
                <Text style={s.dropdownItemSub}>{h.city}, {h.country}</Text>
              </TouchableOpacity>
            ))}
            {hospitals.length === 0 && (
              <Text style={s.dropdownEmpty}>No hospitals found</Text>
            )}
          </View>
        )}
      </View>

      {/* Section: Medical Info */}
      <View style={s.sectionHeader}>
        <Ionicons name="medical-outline" size={16} color={C.primary} />
        <Text style={s.sectionTitle}>Medical Details</Text>
      </View>

      <View style={s.section}>
        <Text style={s.label}>Specialization *</Text>
        <TextInput style={s.input} value={form.specialization}
          onChangeText={v => setForm({ ...form, specialization: v })}
          placeholder="Cardiology, Oncology, Orthopedics..." placeholderTextColor={C.text3} />
      </View>

      <View style={s.section}>
        <Text style={s.label}>Sub-Specialty</Text>
        <TextInput style={s.input} value={form.subSpecialty}
          onChangeText={v => setForm({ ...form, subSpecialty: v })}
          placeholder="e.g. Interventional Cardiology" placeholderTextColor={C.text3} />
      </View>

      <View style={s.section}>
        <Text style={s.label}>Medical Degree *</Text>
        <TextInput style={s.input} value={form.medicalDegree}
          onChangeText={v => setForm({ ...form, medicalDegree: v })}
          placeholder="MBBS, MD, MS, MCh..." placeholderTextColor={C.text3} />
      </View>

      <View style={s.row}>
        <View style={[s.section, { flex: 1 }]}>
          <Text style={s.label}>University</Text>
          <TextInput style={s.input} value={form.university}
            onChangeText={v => setForm({ ...form, university: v })}
            placeholder="AIIMS" placeholderTextColor={C.text3} />
        </View>
        <View style={[s.section, { flex: 1 }]}>
          <Text style={s.label}>Grad. Year</Text>
          <TextInput style={s.input} value={form.graduationYear}
            onChangeText={v => setForm({ ...form, graduationYear: v.replace(/[^0-9]/g, '') })}
            placeholder="2005" placeholderTextColor={C.text3} keyboardType="numeric" />
        </View>
      </View>

      <View style={s.row}>
        <View style={[s.section, { flex: 1 }]}>
          <Text style={s.label}>License No.</Text>
          <TextInput style={s.input} value={form.licenseNumber}
            onChangeText={v => setForm({ ...form, licenseNumber: v })}
            placeholder="MCI-123456" placeholderTextColor={C.text3} />
        </View>
        <View style={[s.section, { flex: 1 }]}>
          <Text style={s.label}>Experience (yrs)</Text>
          <TextInput style={s.input} value={form.yearsExperience}
            onChangeText={v => setForm({ ...form, yearsExperience: v.replace(/[^0-9]/g, '') })}
            placeholder="15" placeholderTextColor={C.text3} keyboardType="numeric" />
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.label}>Bio</Text>
        <TextInput style={[s.input, s.textArea]} value={form.bio}
          onChangeText={v => setForm({ ...form, bio: v })}
          placeholder="Brief professional biography..." placeholderTextColor={C.text3}
          multiline numberOfLines={4} />
      </View>

      {/* Section: Settings */}
      <View style={s.sectionHeader}>
        <Ionicons name="settings-outline" size={16} color={C.primary} />
        <Text style={s.sectionTitle}>Practice Settings</Text>
      </View>

      <View style={s.row}>
        <View style={[s.section, { flex: 1 }]}>
          <Text style={s.label}>Consult Fee (USD)</Text>
          <TextInput style={s.input} value={form.consultationFee}
            onChangeText={v => setForm({ ...form, consultationFee: v.replace(/[^0-9.]/g, '') })}
            placeholder="150" placeholderTextColor={C.text3} keyboardType="decimal-pad" />
        </View>
        <View style={[s.section, { flex: 1 }]}>
          <Text style={s.label}>Max Cases/Month</Text>
          <TextInput style={s.input} value={form.maxCasesPerMonth}
            onChangeText={v => setForm({ ...form, maxCasesPerMonth: v.replace(/[^0-9]/g, '') })}
            placeholder="10" placeholderTextColor={C.text3} keyboardType="numeric" />
        </View>
      </View>

      <View style={s.section}>
        <View style={s.toggleRow}>
          <View>
            <Text style={s.label}>Featured Doctor</Text>
            <Text style={s.toggleSub}>Show on the public website homepage</Text>
          </View>
          <Switch
            value={form.isFeatured}
            onValueChange={v => setForm({ ...form, isFeatured: v })}
            trackColor={{ false: C.border, true: C.primary }}
          />
        </View>
      </View>

      {/* Section: Account */}
      <View style={s.sectionHeader}>
        <Ionicons name="key-outline" size={16} color={C.primary} />
        <Text style={s.sectionTitle}>Portal Access</Text>
      </View>

      <View style={s.section}>
        <Text style={s.label}>Temporary Password</Text>
        <TextInput style={s.input} value={form.password}
          onChangeText={v => setForm({ ...form, password: v })}
          placeholder="Leave blank to auto-generate" placeholderTextColor={C.text3}
          secureTextEntry autoCapitalize="none" />
        <Text style={s.hint}>Doctor will be prompted to change on first login.</Text>
      </View>

      {/* Actions */}
      <View style={s.section}>
        <TouchableOpacity
          style={[s.submitBtn, createMutation.isPending && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={createMutation.isPending}
        >
          {createMutation.isPending
            ? <ActivityIndicator color={C.white} />
            : (
              <View style={s.btnInner}>
                <Ionicons name="person-add-outline" size={18} color={C.white} />
                <Text style={s.submitText}>Create Doctor</Text>
              </View>
            )
          }
        </TouchableOpacity>
        <TouchableOpacity style={s.cancelBtn} onPress={() => router.back()}>
          <Text style={s.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 20, paddingTop: 24, paddingBottom: 4,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.primary, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', gap: 0 },
  section: { paddingHorizontal: 20, marginTop: 12 },
  label: { fontSize: 13, fontWeight: '600', color: C.text2, marginBottom: 6 },
  input: {
    backgroundColor: C.white, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: C.text1, borderWidth: 1, borderColor: C.border,
  },
  textArea: { minHeight: 90, textAlignVertical: 'top' },
  hint: { fontSize: 11, color: C.text3, marginTop: 4, marginLeft: 2 },
  pickerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pickerVal: { fontSize: 14, color: C.text1, flex: 1 },
  pickerPlaceholder: { fontSize: 14, color: C.text3, flex: 1 },
  dropdown: {
    backgroundColor: C.white, borderRadius: 12, borderWidth: 1, borderColor: C.border,
    marginTop: 4, maxHeight: 260, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5,
  },
  dropdownSearch: {
    paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: C.text1,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  dropdownItem: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.bg },
  dropdownItemText: { fontSize: 14, fontWeight: '600', color: C.text1 },
  dropdownItemSub: { fontSize: 11, color: C.text3, marginTop: 2 },
  dropdownEmpty: { padding: 16, fontSize: 13, color: C.text3, textAlign: 'center' },
  toggleRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: C.white, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: C.border,
  },
  toggleSub: { fontSize: 11, color: C.text3, marginTop: 2 },
  submitBtn: { backgroundColor: C.primary, borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 10 },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  submitText: { color: C.white, fontWeight: '700', fontSize: 15 },
  cancelBtn: { backgroundColor: C.white, borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  cancelText: { color: C.text2, fontWeight: '600', fontSize: 15 },
});
