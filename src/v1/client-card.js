import $ from 'jquery';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../shared/icons.css';
import './legacy.css';
import { createNote, getClient, getNotes, updateContact } from '../shared/api.js';
import { iconClass, LAYOUT_V1 } from '../shared/icons.js';
import { formatDateTime, fullName } from '../shared/format.js';
import { formatNoteCounter, normalizeNoteContent, resolveNoteSubmitError, validateNoteContent } from '../shared/note-validation.js';

var CLIENT_ID = 1;
var contacts = [];
var notes = [];
var noteSubmitting = false;

function buildIcon(name) {
    return $('<i>').addClass(iconClass(name, LAYOUT_V1)).attr('aria-hidden', 'true');
}

function renderClient(client) {
    $('#client-name').text(client.name);
    $('#client-details').empty().append(
        $('<dt>').text('NIP'),
        $('<dd>').text(client.taxId),
        $('<dt>').text('Miasto'),
        $('<dd>').text(client.city),
        $('<dt>').text('Opiekun'),
        $('<dd>').append(buildIcon('user'), document.createTextNode(' ' + client.owner))
    );
}

function visibleContacts() {
    var onlyActive = $('#only-active').is(':checked');

    return contacts.filter(function (contact) {
        return !onlyActive || contact.active;
    });
}

function buildContactRow(contact) {
    var $nameCell = $('<td>').append(
        $('<strong>').text(fullName(contact)),
        $('<br>'),
        $('<small>').text(contact.position)
    );

    if (contact.sharedWith.length > 0) {
        var sharedNames = contact.sharedWith.map(function (item) { return item.clientName; }).join(', ');

        $nameCell.append(
            $('<div class="v1-shared">').append(
                buildIcon('shared'),
                document.createTextNode(' Kontakt także u: ' + sharedNames)
            )
        );
    }

    return $('<tr class="contact-row">')
        .toggleClass('v1-inactive', !contact.active)
        .attr('data-id', contact.id)
        .append(
            $nameCell,
            $('<td>').text(contact.email),
            $('<td>').text(contact.phone),
            $('<td>').append(
                $('<a href="#" class="js-edit-contact">').append(buildIcon('edit'), document.createTextNode(' Edytuj'))
            )
        );
}

function renderContacts() {
    var visible = visibleContacts();

    $('#contacts-body').empty().append(visible.map(buildContactRow));
    $('#contacts-count').text(visible.length);
}

function buildNoteItem(note) {
    return $('<li class="v1-note">').append(
        $('<div class="v1-note-meta">').append(
            buildIcon('note'),
            document.createTextNode(' ' + note.author + ', ' + formatDateTime(note.createdAt))
        ),
        $('<div class="v1-note-content">').text(note.content)
    );
}

function renderNotes(items) {
    var $list = $('#notes-list').empty();

    if (items.length === 0) {
        $list.append($('<li class="v1-note">').text('Brak notatek.'));
        return;
    }

    $list.append(items.map(buildNoteItem));
}

function openContactForm(contactId) {
    var contact = contacts.find(function (item) { return item.id === contactId; });
    var $form = $('#contact-form');

    $form.find('[name=id]').val(contact.id);
    $form.find('[name=position]').val(contact.position);
    $form.find('[name=phone]').val(contact.phone);
    $form.find('[name=active]').prop('checked', contact.active);
    $form.find('[name=marketingConsent]').prop('checked', contact.marketingConsent);
    $('#contact-form-name').text(fullName(contact));
    $('#contact-form-message').text('');
    $form.fadeIn(200);
}

function saveContact(event) {
    event.preventDefault();
    var $form = $(this);
    var contactId = Number($form.find('[name=id]').val());
    var data = {
        position: $form.find('[name=position]').val(),
        phone: $form.find('[name=phone]').val(),
        active: $form.find('[name=active]').prop('checked'),
        marketingConsent: $form.find('[name=marketingConsent]').prop('checked')
    };

    updateContact(contactId, CLIENT_ID, data)
        .then(function (updated) {
            contacts = contacts.map(function (item) { return item.id === updated.id ? updated : item; });
            renderContacts();
            $('#contact-form-message').text('Zapisano.');
        })
        .catch(function (error) {
            $('#contact-form-message').text(error.message);
        });
}

function updateNoteCounter() {
    $('#note-counter').text(formatNoteCounter($('#note-content').val()));
}

function showNoteFieldError(message) {
    $('#note-content').toggleClass('is-invalid', !!message).attr('aria-invalid', message ? 'true' : 'false');
    $('#note-error').text(message);
}

function handleNoteInput() {
    var $content = $('#note-content');

    updateNoteCounter();

    // Typing only clears an existing field error. New errors appear on submit.
    if ($content.hasClass('is-invalid') && validateNoteContent($content.val()) === '') {
        showNoteFieldError('');
    }
}

function submitNote(event) {
    event.preventDefault();

    if (noteSubmitting) {
        return;
    }

    var $content = $('#note-content');
    var $submit = $('#note-submit');
    var error = validateNoteContent($content.val());

    showNoteFieldError(error);
    $('#note-form-message').text('');

    if (error) {
        return;
    }

    noteSubmitting = true;
    $content.prop('readOnly', true);
    $submit.prop('disabled', true).text('Zapisywanie…');

    createNote(CLIENT_ID, normalizeNoteContent($content.val()))
        .then(function (note) {
            notes.unshift(note);
            renderNotes(notes);
            $content.val('');
            updateNoteCounter();
        })
        .catch(function (submitError) {
            var resolved = resolveNoteSubmitError(submitError);

            showNoteFieldError(resolved.fieldError);
            $('#note-form-message').text(resolved.formError);
        })
        .finally(function () {
            noteSubmitting = false;
            $content.prop('readOnly', false);
            $submit.prop('disabled', false).text('Dodaj notatkę');
        });
}

$(function () {
    getClient(CLIENT_ID).then(function (client) {
        renderClient(client);
        contacts = client.contacts;
        renderContacts();
    });

    getNotes(CLIENT_ID).then(function (loaded) {
        // A note added before this response arrives is already in `notes` and must stay on top.
        var knownIds = notes.map(function (note) { return note.id; });

        notes = notes.concat(loaded.filter(function (note) { return knownIds.indexOf(note.id) === -1; }));
        renderNotes(notes);
    });

    updateNoteCounter();
    $('#note-content').on('input', handleNoteInput);
    $('#note-form').on('submit', submitNote);

    $('#only-active').on('change', renderContacts);

    $('#contacts-body').on('click', '.js-edit-contact', function (event) {
        event.preventDefault();
        openContactForm($(this).closest('tr').data('id'));
    });

    $('#contact-form').on('submit', saveContact);

    $('.js-cancel-contact').on('click', function () {
        $('#contact-form').fadeOut(200);
    });
});
