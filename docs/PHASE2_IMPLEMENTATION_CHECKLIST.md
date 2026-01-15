# Phase 2 Implementation Checklist

**Target**: Mobile Doctor App - Core Features  
**Timeline**: Weeks 3-4  
**Last Updated**: January 2025

---

## Overview

This document provides a detailed task breakdown for implementing Phase 2 features of the Mobile Doctor App. Each feature is broken down into actionable tasks with dependencies and acceptance criteria.

---

## 2.1 Rich Text Editor for Opinions

### Prerequisites
- [ ] Research and select React Native rich text editor library
- [ ] Review existing opinion submission API structure
- [ ] Check database schema for HTML content support

### Backend Tasks
- [ ] Update `MedicalOpinion` model to accept HTML content (if needed)
- [ ] Update opinion submission API to handle HTML content
- [ ] Add draft saving endpoint: `POST /api/doctor/cases/[id]/opinion/draft`
- [ ] Add draft retrieval endpoint: `GET /api/doctor/cases/[id]/opinion/draft`
- [ ] Add validation for HTML content (sanitization)
- [ ] Test API with HTML content

### Frontend Tasks
- [ ] Install rich text editor package (`react-native-pell-rich-editor` or alternative)
- [ ] Create `RichTextEditor` component in `apps/mobile-doctor-app/src/components/`
- [ ] Implement toolbar with formatting buttons:
  - [ ] Bold, italic, underline
  - [ ] Bullet list, numbered list
  - [ ] Headings (H1-H3)
  - [ ] Text alignment
  - [ ] Undo/redo
  - [ ] Link insertion
  - [ ] Image insertion
- [ ] Add character/word counter
- [ ] Implement auto-save to AsyncStorage (every 30 seconds)
- [ ] Add preview mode toggle
- [ ] Integrate editor into case detail screen
- [ ] Replace existing `TextInput` components
- [ ] Add loading states
- [ ] Add error handling
- [ ] Test on iOS and Android

### Testing
- [ ] Test formatting preservation on submission
- [ ] Test draft auto-save functionality
- [ ] Test with long content (5000+ characters)
- [ ] Test image insertion and display
- [ ] Test undo/redo functionality
- [ ] Test on different screen sizes
- [ ] Test accessibility (VoiceOver/TalkBack)

### Acceptance Criteria
- ✅ Rich text editor replaces plain text inputs
- ✅ All formatting options work correctly
- ✅ Drafts auto-save every 30 seconds
- ✅ Character/word count displays accurately
- ✅ HTML content saves and displays correctly
- ✅ Works on both iOS and Android

---

## 2.2 Opinion Templates

### Prerequisites
- [ ] Review existing template systems (DocumentTemplate, QuoteTemplate)
- [ ] Design template variable system
- [ ] Plan template sharing model

### Database Tasks
- [ ] Create `MedicalOpinionTemplate` model in Prisma schema
- [ ] Run migration
- [ ] Add seed data for default templates (optional)

### Backend Tasks
- [ ] Create template API routes:
  - [ ] `GET /api/doctor/opinion-templates` - List templates
  - [ ] `POST /api/doctor/opinion-templates` - Create template
  - [ ] `GET /api/doctor/opinion-templates/[id]` - Get template
  - [ ] `PUT /api/doctor/opinion-templates/[id]` - Update template
  - [ ] `DELETE /api/doctor/opinion-templates/[id]` - Delete template
  - [ ] `POST /api/doctor/opinion-templates/[id]/apply` - Apply template
- [ ] Implement variable substitution logic
- [ ] Add template usage tracking
- [ ] Add template sharing logic (hospital team)
- [ ] Add authorization checks (doctor owns template or hospital template)
- [ ] Test all API endpoints

### Frontend Tasks
- [ ] Create template library screen: `apps/mobile-doctor-app/src/app/(tabs)/templates/opinions.tsx`
- [ ] Create template editor screen: `apps/mobile-doctor-app/src/app/(tabs)/templates/opinions/[id].tsx`
- [ ] Create template selector component (modal)
- [ ] Integrate template selector into case detail screen
- [ ] Implement template list with categories
- [ ] Implement template creation form
- [ ] Implement template editor with variable placeholders
- [ ] Implement variable preview
- [ ] Implement template application with variable substitution
- [ ] Add template usage analytics display
- [ ] Add template sharing UI
- [ ] Add search/filter for templates

### Testing
- [ ] Test template creation
- [ ] Test template editing
- [ ] Test variable substitution
- [ ] Test template application to opinion form
- [ ] Test template sharing
- [ ] Test with multiple templates
- [ ] Test template deletion

### Acceptance Criteria
- ✅ Doctors can create custom templates
- ✅ Templates support variable substitution
- ✅ Templates can be applied to opinion forms
- ✅ Templates can be shared with hospital team
- ✅ Template usage is tracked
- ✅ Default templates available by category

---

## 2.3 Enhanced Video Consultation

### Prerequisites
- [ ] Review existing WebRTC implementation
- [ ] Identify enhancement priorities
- [ ] Review case notes API

### Backend Tasks
- [ ] Create consultation summary API: `POST /api/doctor/consultations/[id]/summary`
- [ ] Add consultation notes API: `POST /api/doctor/consultations/[id]/notes`
- [ ] Enhance call analytics tracking
- [ ] Add pre-call device test endpoint (optional)

### Frontend Tasks - Pre-Call
- [ ] Create pre-call test screen: `apps/mobile-doctor-app/src/app/(tabs)/consultations/[id]/pre-call.tsx`
- [ ] Implement camera test
- [ ] Implement microphone test
- [ ] Implement speaker test
- [ ] Implement network quality check
- [ ] Add case notes preview
- [ ] Add patient information quick view
- [ ] Add agenda/notes preparation
- [ ] Add navigation from pre-call to video call

### Frontend Tasks - During Call
- [ ] Enhance existing video call screen
- [ ] Improve picture-in-picture implementation
- [ ] Enhance screen sharing UI
- [ ] Add document sharing during call
- [ ] Add real-time note-taking panel
- [ ] Add quick actions menu
- [ ] Improve call quality indicator
- [ ] Enhance recording controls
- [ ] Improve chat panel UI
- [ ] Add participant list with roles
- [ ] Add gesture controls (swipe to minimize)
- [ ] Improve error handling
- [ ] Add reconnection logic

### Frontend Tasks - Post-Call
- [ ] Create post-call screen: `apps/mobile-doctor-app/src/app/(tabs)/consultations/[id]/post-call.tsx`
- [ ] Implement consultation summary generation
- [ ] Add auto-save notes to case
- [ ] Add follow-up appointment scheduling
- [ ] Add recording playback (if recorded)
- [ ] Add case status update prompt
- [ ] Add navigation back to case detail

### Testing
- [ ] Test pre-call device tests
- [ ] Test all call controls
- [ ] Test screen sharing
- [ ] Test document sharing
- [ ] Test note-taking during call
- [ ] Test recording functionality
- [ ] Test reconnection after network issues
- [ ] Test post-call summary generation
- [ ] Test on different network conditions

### Acceptance Criteria
- ✅ Pre-call device tests work correctly
- ✅ All call enhancements function properly
- ✅ Notes save during and after call
- ✅ Consultation summary generates correctly
- ✅ Reconnection works after network issues
- ✅ Works on both iOS and Android

---

## 2.4 Calendar Integration

### Prerequisites
- [ ] Research React Native calendar libraries
- [ ] Review existing appointments API
- [ ] Plan calendar view structure

### Backend Tasks
- [ ] Enhance appointments API to support date range queries
- [ ] Optimize API response for calendar views
- [ ] Add appointment conflict detection endpoint (optional)

### Frontend Tasks
- [ ] Install calendar library (`react-native-calendars`)
- [ ] Create calendar component: `apps/mobile-doctor-app/src/components/AppointmentCalendar.tsx`
- [ ] Implement month view
- [ ] Implement week view
- [ ] Implement day view
- [ ] Add view toggle (List/Calendar) in appointments screen
- [ ] Add appointment indicators on calendar dates
- [ ] Add color-coding for appointment types
- [ ] Add tap to view appointment details
- [ ] Add swipe navigation between months/weeks
- [ ] Add today indicator
- [ ] Add available slots highlighting
- [ ] Add conflict detection visualization
- [ ] Integrate with existing appointments API
- [ ] Add loading states
- [ ] Add empty states
- [ ] Optimize performance for large date ranges

### Testing
- [ ] Test month view rendering
- [ ] Test week view rendering
- [ ] Test day view rendering
- [ ] Test appointment indicators
- [ ] Test navigation between views
- [ ] Test appointment detail modal
- [ ] Test with many appointments
- [ ] Test performance with large datasets
- [ ] Test on different screen sizes

### Acceptance Criteria
- ✅ Calendar displays appointments correctly
- ✅ All three views (month/week/day) work
- ✅ Appointments are color-coded by type
- ✅ Tapping appointment shows details
- ✅ Smooth navigation between views
- ✅ Performance is acceptable with many appointments

---

## 2.5 Messages/Communication

### Prerequisites
- [ ] Review existing Message model in schema
- [ ] Review existing message APIs
- [ ] Plan real-time update strategy

### Backend Tasks
- [ ] Create doctor message endpoints:
  - [ ] `GET /api/doctor/messages` - List conversations
  - [ ] `GET /api/doctor/messages/[conversationId]` - Get messages
  - [ ] `POST /api/doctor/messages` - Send message
  - [ ] `POST /api/doctor/messages/[id]/read` - Mark as read
  - [ ] `GET /api/doctor/messages/stream` - Real-time updates
- [ ] Implement conversation grouping logic
- [ ] Add message search endpoint
- [ ] Integrate with Socket.io for real-time updates
- [ ] Add file upload support for attachments
- [ ] Add message status tracking (sending, sent, delivered, read)
- [ ] Test all endpoints

### Frontend Tasks - Infrastructure
- [ ] Install Socket.io client (if not already installed)
- [ ] Create message service: `apps/mobile-doctor-app/src/services/api/messages.ts`
- [ ] Create message store (Zustand): `apps/mobile-doctor-app/src/store/messageStore.ts`
- [ ] Set up Socket.io connection
- [ ] Implement real-time message updates

### Frontend Tasks - Screens
- [ ] Create messages list screen: `apps/mobile-doctor-app/src/app/(tabs)/messages.tsx`
- [ ] Create chat screen: `apps/mobile-doctor-app/src/app/(tabs)/messages/[conversationId].tsx`
- [ ] Create new message screen: `apps/mobile-doctor-app/src/app/(tabs)/messages/new.tsx`
- [ ] Add messages tab to navigation

### Frontend Tasks - Components
- [ ] Create `MessageBubble` component
- [ ] Create `AttachmentPreview` component
- [ ] Create `VoiceMessagePlayer` component
- [ ] Create `InputToolbar` component
- [ ] Create `TypingIndicator` component
- [ ] Create `ReadReceipt` component
- [ ] Create `ConversationItem` component

### Frontend Tasks - Features
- [ ] Implement conversation list
- [ ] Implement message thread
- [ ] Implement message sending
- [ ] Implement rich text input
- [ ] Implement file attachment (images, PDFs)
- [ ] Implement voice message recording
- [ ] Implement voice message playback
- [ ] Implement read receipts
- [ ] Implement typing indicators
- [ ] Implement message status indicators
- [ ] Implement message search
- [ ] Implement unread message indicators
- [ ] Implement push notifications integration
- [ ] Implement offline message queuing
- [ ] Add message caching for offline access

### Testing
- [ ] Test message sending
- [ ] Test message receiving (real-time)
- [ ] Test file attachments
- [ ] Test voice messages
- [ ] Test read receipts
- [ ] Test typing indicators
- [ ] Test offline functionality
- [ ] Test push notifications
- [ ] Test message search
- [ ] Test with multiple conversations
- [ ] Test performance with many messages

### Acceptance Criteria
- ✅ Doctors can send and receive messages
- ✅ Real-time updates work correctly
- ✅ File attachments work
- ✅ Voice messages work
- ✅ Read receipts display correctly
- ✅ Push notifications work
- ✅ Offline functionality works
- ✅ Works on both iOS and Android

---

## Implementation Order

### Recommended Sequence:
1. **Rich Text Editor** (3-4 days) - Foundation for other features
2. **Messages/Communication** (5-6 days) - High priority, independent
3. **Calendar Integration** (4-5 days) - Medium priority, independent
4. **Enhanced Video Consultation** (3-4 days) - Enhance existing feature
5. **Opinion Templates** (4-5 days) - Depends on Rich Text Editor

### Dependencies:
- Opinion Templates → Rich Text Editor
- Enhanced Video Consultation → Existing WebRTC implementation
- All others are independent

---

## Testing Strategy

### Unit Tests
- [ ] Test rich text editor component
- [ ] Test template variable substitution
- [ ] Test calendar date calculations
- [ ] Test message formatting

### Integration Tests
- [ ] Test opinion submission with rich text
- [ ] Test template application flow
- [ ] Test video call enhancements
- [ ] Test calendar appointment display
- [ ] Test message sending/receiving

### E2E Tests
- [ ] Test complete opinion submission flow
- [ ] Test video consultation flow
- [ ] Test calendar appointment booking
- [ ] Test message conversation flow

---

## Performance Considerations

### Rich Text Editor
- [ ] Optimize HTML rendering
- [ ] Limit image sizes
- [ ] Implement lazy loading for long content

### Calendar
- [ ] Implement pagination for appointments
- [ ] Cache calendar data
- [ ] Optimize re-renders

### Messages
- [ ] Implement message pagination
- [ ] Cache messages locally
- [ ] Optimize real-time updates
- [ ] Compress images before sending

### Video Consultation
- [ ] Optimize bandwidth usage
- [ ] Implement adaptive quality
- [ ] Cache case notes locally

---

## Security Considerations

### Rich Text Editor
- [ ] Sanitize HTML content before saving
- [ ] Validate content length
- [ ] Prevent XSS attacks

### Templates
- [ ] Validate template ownership
- [ ] Sanitize template variables
- [ ] Prevent template injection

### Messages
- [ ] Encrypt sensitive messages
- [ ] Validate file uploads
- [ ] Implement message expiration (optional)
- [ ] Prevent screenshot (if possible)

### Video Consultation
- [ ] Secure WebRTC connections
- [ ] Encrypt recorded consultations
- [ ] Validate participant access

---

## Documentation Tasks

- [ ] Update API documentation
- [ ] Create component documentation
- [ ] Update user guide
- [ ] Create developer guide for new features
- [ ] Update architecture documentation

---

## Deployment Checklist

- [ ] All features tested on iOS
- [ ] All features tested on Android
- [ ] Performance benchmarks met
- [ ] Security review completed
- [ ] Documentation updated
- [ ] Migration scripts tested (if database changes)
- [ ] Rollback plan prepared

---

## Notes

- Each feature should be implemented in a separate branch
- Code reviews required before merging
- All features should follow existing code style
- Accessibility should be considered for all features
- Internationalization (i18n) should be considered for future

---

**Last Updated**: January 2025  
**Next Review**: After Phase 2 completion
