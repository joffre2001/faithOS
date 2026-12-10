package com.obysoft.faithOS.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class ZelleContactTest {

    @Test
    void acceptsEmailAddressesAndUsMobileNumbers() {
        assertEquals("give@grace.example", ChurchService.normalizeZelleContact("Give@Grace.example"));
        assertEquals("+15551234567", ChurchService.normalizeZelleContact("(555) 123-4567"));
        assertEquals("+15551234567", ChurchService.normalizeZelleContact("+1 555 123 4567"));
        assertNull(ChurchService.normalizeZelleContact(null));
    }

    @Test
    void rejectsValuesZelleCannotSendTo() {
        assertThrows(IllegalArgumentException.class, () -> ChurchService.normalizeZelleContact("12345"));
        assertThrows(IllegalArgumentException.class, () -> ChurchService.normalizeZelleContact("not an email@"));
        assertThrows(IllegalArgumentException.class, () -> ChurchService.normalizeZelleContact("+55 11 91234-5678"));
    }
}
