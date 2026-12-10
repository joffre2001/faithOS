package com.obysoft.faithOS.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import com.obysoft.faithOS.dto.MessageContactResponse;
import com.obysoft.faithOS.entity.Church;
import com.obysoft.faithOS.entity.Role;
import com.obysoft.faithOS.entity.User;
import com.obysoft.faithOS.repository.MemberMessageRepository;
import com.obysoft.faithOS.repository.UserRepository;

class MemberMessageUnreadTest {

    @Test
    void contactsCarryTheNumberOfUnreadMessagesEachOneSent() {
        Church church = new Church();
        ReflectionTestUtils.setField(church, "id", 1L);
        User me = user(7L, "Grace", "Lee", Role.MEMBER, church);
        User pastor = user(2L, "John", "Pastor", Role.PASTOR, church);
        User leader = user(3L, "Ana", "Leader", Role.LEADER, church);
        User member = user(4L, "Other", "Member", Role.MEMBER, church);

        MemberMessageRepository messages = mock(MemberMessageRepository.class);
        UserRepository users = mock(UserRepository.class);
        CurrentChurchService current = mock(CurrentChurchService.class);
        when(current.user()).thenReturn(me);
        when(users.findAllByChurchIdAndActiveTrueOrderByFirstNameAsc(1L)).thenReturn(List.of(leader, me, pastor, member));
        when(messages.unreadCountsBySender(1L, 7L)).thenReturn(List.<Object[]>of(new Object[] {2L, 3L}));

        List<MessageContactResponse> contacts = new MemberMessageService(messages, users, current, mock(SensitiveDataService.class), 730).contacts();

        assertThat(contacts).extracting(MessageContactResponse::id, MessageContactResponse::unreadCount)
                .containsExactly(org.assertj.core.groups.Tuple.tuple(3L, 0L), org.assertj.core.groups.Tuple.tuple(2L, 3L));
    }

    private static User user(Long id, String first, String last, Role role, Church church) {
        User user = new User();
        user.setId(id);
        user.setFirstName(first);
        user.setLastName(last);
        user.setRole(role);
        user.setChurch(church);
        return user;
    }
}
