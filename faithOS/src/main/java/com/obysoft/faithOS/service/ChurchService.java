package com.obysoft.faithOS.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.obysoft.faithOS.dto.ChurchRequest;
import com.obysoft.faithOS.dto.ChurchResponse;
import com.obysoft.faithOS.entity.Church;
import com.obysoft.faithOS.exception.DuplicateResourceException;
import com.obysoft.faithOS.exception.ResourceNotFoundException;
import com.obysoft.faithOS.repository.ChurchRepository;

@Service
public class ChurchService {

    private final ChurchRepository churchRepository;
    private final SensitiveDataService sensitiveData;

    public ChurchService(ChurchRepository churchRepository, SensitiveDataService sensitiveData) {
        this.churchRepository = churchRepository;
        this.sensitiveData = sensitiveData;
    }

    public List<ChurchResponse> findAll() {
        return churchRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ChurchResponse createChurch(ChurchRequest request) {

        Church church = new Church();

        church.setName(request.getName());
        church.setEmail(request.getEmail());
        church.setPhone(request.getPhone());
        church.setAddress(request.getAddress());
        church.setCnpj(trimToNull(request.getCnpj()));
        church.setPrincipalPastor(request.getPrincipalPastor());
        applyPaymentSettings(church, request);

        if (churchRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new DuplicateResourceException("Email already registered.");

        }

        if (church.getCnpj() != null
                && churchRepository.findByCnpj(church.getCnpj()).isPresent()) {
            throw new DuplicateResourceException("CNPJ already registered.");
        }

        Church savedChurch = churchRepository.save(church);

        return toResponse(savedChurch);

    }

    public ChurchResponse getChurchById(Long id) {

        Church church = churchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Church not found with id: " + id));

        return toResponse(church);
    }

    private ChurchResponse toResponse(Church church) {

        ChurchResponse response = new ChurchResponse();

        response.setId(church.getId());
        response.setName(church.getName());
        response.setEmail(church.getEmail());
        response.setPhone(church.getPhone());
        response.setAddress(church.getAddress());
        response.setCnpj(church.getCnpj());
        response.setPrincipalPastor(church.getPrincipalPastor());
        response.setPixKey(sensitiveData.decrypt(church.getPixKey()));
        response.setPixRecipient(church.getPixRecipient());
        response.setPixCity(church.getPixCity());
        response.setCurrency(church.getCurrency());
        response.setZelleContact(sensitiveData.decrypt(church.getZelleContact()));
        response.setZelleRecipient(church.getZelleRecipient());
        if (church.getLogoData() != null) response.setLogoUrl("/api/churches/current/logo");

        return response;
    }

    public List<ChurchResponse> getAllChurches() {

        return churchRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ChurchResponse updateChurch(Long id, ChurchRequest request) {

        Church church = churchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Church not found with id: " + id));

        if (churchRepository.existsByEmailAndIdNot(
                request.getEmail(), id)) {

            throw new DuplicateResourceException(
                    "Email already registered."
            );
        }

        String cnpj = trimToNull(request.getCnpj());
        if (cnpj != null && churchRepository.existsByCnpjAndIdNot(cnpj, id)) {

            throw new DuplicateResourceException(
                    "CNPJ already registered."
            );
        }

        church.setName(request.getName());
        church.setEmail(request.getEmail());
        church.setPhone(request.getPhone());
        church.setAddress(request.getAddress());
        church.setCnpj(trimToNull(request.getCnpj()));
        church.setPrincipalPastor(request.getPrincipalPastor());
        applyPaymentSettings(church, request);

        Church updated = churchRepository.save(church);

        return toResponse(updated);
    }

    public void deleteChurch(Long id) {

        Church church = churchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Church not found with id: " + id));

        churchRepository.delete(church);
    }

    private void applyPaymentSettings(Church church, ChurchRequest request) {
        if (request.getCurrency() != null) {
            church.setCurrency(request.getCurrency());
        }
        String pixKey = trimToNull(request.getPixKey());
        String zelleContact = normalizeZelleContact(trimToNull(request.getZelleContact()));
        // PIX pays in reais and Zelle in U.S. dollars, so each needs the matching currency,
        // or donations would be recorded in the wrong currency.
        if (pixKey != null && !"BRL".equals(church.getCurrency())) {
            throw new IllegalArgumentException("PIX donations are in Brazilian reais. Set the church currency to BRL to use PIX.");
        }
        if (zelleContact != null && !"USD".equals(church.getCurrency())) {
            throw new IllegalArgumentException("Zelle donations are in U.S. dollars. Set the church currency to USD to use Zelle.");
        }
        church.setPixKey(sensitiveData.encrypt(pixKey));
        church.setPixRecipient(trimToNull(request.getPixRecipient()));
        church.setPixCity(trimToNull(request.getPixCity()));
        church.setZelleContact(sensitiveData.encrypt(zelleContact));
        church.setZelleRecipient(trimToNull(request.getZelleRecipient()));
    }

    /** Zelle accepts an email address or a U.S. mobile number; phones are stored as +1XXXXXXXXXX. */
    static String normalizeZelleContact(String value) {
        if (value == null) return null;
        if (value.contains("@")) {
            if (!value.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")) {
                throw new IllegalArgumentException("Enter the email address or U.S. mobile number your church enrolled with Zelle.");
            }
            return value.toLowerCase();
        }
        String digits = value.replaceAll("\\D", "");
        if (digits.length() == 11 && digits.startsWith("1")) digits = digits.substring(1);
        if (digits.length() != 10) {
            throw new IllegalArgumentException("Enter the email address or U.S. mobile number your church enrolled with Zelle.");
        }
        return "+1" + digits;
    }

    private String trimToNull(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }

}
